import type { Result } from './sheet';

export type SqlDialect = 'mysql' | 'postgresql' | 'oracle' | 'mssql';

export type SqlQueryType = 'create' | 'insert' | 'package' | 'procedure' | 'function';

export interface SqlOptions {
  dialect: SqlDialect;
  tableName: string;
  queryType: SqlQueryType;
  packageName?: string;
  procedureName?: string;
  functionName?: string;
  includeHeaderComment?: boolean;
}

export interface CreateTableOptions {
  dialect: SqlDialect;
  tableName: string;
  ifNotExists?: boolean;
}

export interface InsertQueryOptions {
  dialect: SqlDialect;
  tableName: string;
  useParameterized?: boolean;
}

export interface ProcedureOptions {
  dialect: SqlDialect;
  procedureName: string;
  headers: string[];
}

export interface PackageOptions {
  dialect: SqlDialect;
  packageName: string;
  procedureName: string;
  headers: string[];
}

export interface FunctionOptions {
  dialect: SqlDialect;
  functionName: string;
  headers: string[];
  returnType?: string;
}

export interface SqlResult {
  query: string;
  dialect: SqlDialect;
  queryType: SqlQueryType;
  rowCount: number;
  estimatedSize: number; // in bytes
}

export type SqlGenerationResult = Result<SqlResult>;
