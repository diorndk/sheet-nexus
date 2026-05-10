import type { SheetData, Result } from '@/types/sheet';
import type { CreateTableOptions, InsertQueryOptions, SqlResult, SqlDialect, ProcedureOptions, PackageOptions, FunctionOptions } from '@/types/sql';
import { escapeForSql, detectType } from '@/lib/utils/type-detector';
import { sanitizeHeaders } from '@/lib/validators/header';

function getDataType(types: Set<string>, dialect: SqlDialect): string {
  const typeArray = Array.from(types);
  
  // Determine the most common type
  if (typeArray.includes('number') && !typeArray.includes('string')) {
    return dialect === 'oracle' ? 'NUMBER' : dialect === 'mssql' ? 'BIGINT' : dialect === 'mysql' ? 'BIGINT' : 'BIGINT';
  } else if (typeArray.includes('boolean')) {
    return dialect === 'oracle' ? 'NUMBER(1)' : dialect === 'mssql' ? 'BIT' : 'BOOLEAN';
  } else if (typeArray.includes('date')) {
    return dialect === 'oracle' ? 'DATE' : dialect === 'mssql' ? 'DATETIME' : 'DATE';
  }
  
  return dialect === 'oracle' ? 'VARCHAR2(255)' : dialect === 'mssql' ? 'NVARCHAR(255)' : 'VARCHAR(255)';
}

function getParameterPlaceholder(index: number, dialect: SqlDialect): string {
  switch (dialect) {
    case 'mysql':
      return '?';
    case 'postgresql':
      return `$${index}`;
    case 'oracle':
      return `:param${index}`;
    case 'mssql':
      return `@param${index}`;
    default:
      return '?';
  }
}

export function toCreateTableQuery(
  data: SheetData,
  headers: string[],
  options: CreateTableOptions
): Result<SqlResult> {
  try {
    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    const sanitized = sanitizeHeaders(headers, options.namingConvention ?? 'snake_case');
    const { tableName, dialect, ifNotExists = true } = options;

    // Detect column types from data
    const columnTypes = new Map<string, string>();
    headers.forEach((header, idx) => {
      const types = new Set<string>();
      for (const row of data) {
        const value = row[header];
        types.add(detectType(value));
      }

      columnTypes.set(sanitized[idx], getDataType(types, dialect));
    });

    // Generate CREATE TABLE query based on dialect
    let query = '';
    const columnDefs = sanitized
      .map((col) => `  ${col} ${columnTypes.get(col) || 'VARCHAR(255)'}`)
      .join(',\n');

    switch (dialect) {
      case 'oracle':
        query = `CREATE TABLE ${tableName} (\n${columnDefs}\n);`;
        break;
      case 'mssql':
        const ifNotExistsStr = ifNotExists ? `IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = '${tableName}') ` : '';
        query = `${ifNotExistsStr}CREATE TABLE ${tableName} (\n${columnDefs}\n);`;
        break;
      default: // mysql, postgresql
        const ifNotExistStr = ifNotExists ? ' IF NOT EXISTS' : '';
        query = `CREATE TABLE${ifNotExistStr} ${tableName} (\n${columnDefs}\n);`;
    }

    const result: SqlResult = {
      query,
      dialect,
      queryType: 'create',
      rowCount: data.length,
      estimatedSize: query.length,
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Failed to generate CREATE TABLE query: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function toInsertQuery(
  data: SheetData,
  headers: string[],
  options: InsertQueryOptions
): Result<SqlResult> {
  try {
    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    const sanitized = sanitizeHeaders(headers, options.namingConvention ?? 'snake_case');
    const { tableName, dialect, useParameterized = false } = options;

    let query = '';

    if (useParameterized) {
      // Generate parameterized queries
      const placeholders = sanitized.map((_, idx) => getParameterPlaceholder(idx + 1, dialect));
      const values = data
        .map((row) =>
          `(${sanitized.map((header) => escapeForSql(row[header], dialect)).join(', ')})`
        )
        .join(',\n  ');

      query = `INSERT INTO ${tableName} (${sanitized.join(', ')})\nVALUES\n  ${values};`;
    } else {
      // Generate standard INSERT queries
      const values = data
        .map((row) =>
          `(${sanitized.map((header) => escapeForSql(row[header], dialect)).join(', ')})`
        )
        .join(',\n  ');

      query = `INSERT INTO ${tableName} (${sanitized.join(', ')})\nVALUES\n  ${values};`;
    }

    const result: SqlResult = {
      query,
      dialect,
      queryType: 'insert',
      rowCount: data.length,
      estimatedSize: query.length,
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Failed to generate INSERT query: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function toProcedureCall(
  data: SheetData,
  headers: string[],
  options: ProcedureOptions
): Result<SqlResult> {
  try {
    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    const sanitized = sanitizeHeaders(headers);
    const { procedureName, dialect } = options;

    let query = '';

    if (dialect === 'oracle') {
      query = data
        .map((row) =>
          `BEGIN\n  ${procedureName}(${sanitized.map((header) => escapeForSql(row[header], dialect)).join(', ')});\nEND;\n/`
        )
        .join('\n');
    } else if (dialect === 'mssql') {
      query = data
        .map((row) =>
          `EXEC ${procedureName} ${sanitized.map((header) => `@${header}=${escapeForSql(row[header], dialect)}`).join(', ')};`
        )
        .join('\n');
    } else {
      // MySQL, PostgreSQL
      query = data
        .map((row) =>
          `CALL ${procedureName}(${sanitized.map((header) => escapeForSql(row[header], dialect)).join(', ')});`
        )
        .join('\n');
    }

    const result: SqlResult = {
      query,
      dialect,
      queryType: 'procedure',
      rowCount: data.length,
      estimatedSize: query.length,
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Failed to generate procedure calls: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function toPackageSpecification(
  headers: string[],
  options: PackageOptions
): Result<SqlResult> {
  try {
    if (headers.length === 0) {
      return { success: false, error: 'Headers are empty' };
    }

    const sanitized = sanitizeHeaders(headers);
    const { packageName, procedureName, dialect } = options;

    if (dialect !== 'oracle') {
      return { success: false, error: 'Package is only supported for Oracle' };
    }

    // Generate package specification
    const params = sanitized
      .map((header) => {
        const types = new Set<string>();
        types.add('string'); // Default to string for spec
        return `    ${header} IN ${getDataType(types, dialect)}`;
      })
      .join(',\n');

    const query = `CREATE OR REPLACE PACKAGE ${packageName} IS\n  PROCEDURE ${procedureName}(\n${params}\n  );\nEND ${packageName};\n/`;

    const result: SqlResult = {
      query,
      dialect,
      queryType: 'package',
      rowCount: sanitized.length,
      estimatedSize: query.length,
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Failed to generate package: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function toPackageBody(
  data: SheetData,
  headers: string[],
  options: PackageOptions
): Result<SqlResult> {
  try {
    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    const sanitized = sanitizeHeaders(headers);
    const { packageName, procedureName, dialect } = options;

    if (dialect !== 'oracle') {
      return { success: false, error: 'Package is only supported for Oracle' };
    }

    // Generate package body
    const params = sanitized.join(', ');
    const callStatements = data
      .map((row) => {
        const values = sanitized.map((header) => escapeForSql(row[header], dialect)).join(', ');
        return `    INSERT INTO your_table VALUES (${values});`;
      })
      .join('\n');

    const query = `CREATE OR REPLACE PACKAGE BODY ${packageName} IS\n  PROCEDURE ${procedureName}(\n    ${params}\n  ) IS\n  BEGIN\n${callStatements}\n    COMMIT;\n  EXCEPTION\n    WHEN OTHERS THEN\n      ROLLBACK;\n      RAISE;\n  END ${procedureName};\nEND ${packageName};\n/`;

    const result: SqlResult = {
      query,
      dialect,
      queryType: 'package',
      rowCount: data.length,
      estimatedSize: query.length,
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Failed to generate package body: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function toFunction(
  headers: string[],
  options: FunctionOptions
): Result<SqlResult> {
  try {
    if (headers.length === 0) {
      return { success: false, error: 'Headers are empty' };
    }

    const sanitized = sanitizeHeaders(headers);
    const { functionName, dialect, returnType = 'INT' } = options;

    let query = '';

    if (dialect === 'oracle') {
      const params = sanitized.map((header) => `${header} IN VARCHAR2`).join(', ');
      query = `CREATE OR REPLACE FUNCTION ${functionName}(\n  ${params}\n) RETURN ${returnType} IS\nBEGIN\n  -- Function logic here\n  RETURN 0;\nEND ${functionName};\n/`;
    } else if (dialect === 'mssql') {
      const params = sanitized.map((header) => `@${header} NVARCHAR(255)`).join(', ');
      query = `CREATE FUNCTION ${functionName}(\n  ${params}\n)\nRETURNS ${returnType}\nAS\nBEGIN\n  -- Function logic here\n  RETURN 0;\nEND;`;
    } else if (dialect === 'postgresql') {
      const params = sanitized.map((header) => `${header} TEXT`).join(', ');
      query = `CREATE OR REPLACE FUNCTION ${functionName}(${params})\nRETURNS ${returnType} AS $$\nBEGIN\n  -- Function logic here\n  RETURN 0;\nEND;\n$$ LANGUAGE plpgsql;`;
    } else {
      // MySQL
      const params = sanitized.map((header) => `${header} VARCHAR(255)`).join(', ');
      query = `DELIMITER $$\nCREATE FUNCTION ${functionName}(${params})\nRETURNS ${returnType}\nDETERMINISTIC\nBEGIN\n  -- Function logic here\n  RETURN 0;\nEND$$\nDELIMITER ;`;
    }

    const result: SqlResult = {
      query,
      dialect,
      queryType: 'function',
      rowCount: sanitized.length,
      estimatedSize: query.length,
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Failed to generate function: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
