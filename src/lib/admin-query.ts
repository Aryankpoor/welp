import { parse, toSql } from "pgsql-ast-parser";
import { reportingConnection, reportingViews } from "@/lib/admin-reporting";

const allowedViews = new Set<string>(reportingViews);
const allowedFunctions = new Set(["count", "sum", "avg", "min", "max", "round", "lower", "upper", "coalesce", "nullif"]);
const allowedOperators = new Set(["=", "!=", "<>", ">", "<", ">=", "<=", "+", "-", "*", "/", "%", "AND", "OR", "NOT", "IS NULL", "IS NOT NULL", "LIKE", "ILIKE"]);
const selectFields = new Set(["type", "columns", "from", "where", "groupBy", "having", "orderBy", "limit", "distinct"]);
const expressionTypes = new Set(["ref", "call", "binary", "unary", "integer", "numeric", "string", "boolean", "null"]);

function checkExpressionTree(value: unknown) {
  if (Array.isArray(value)) {
    value.forEach(checkExpressionTree);
    return;
  }
  if (!value || typeof value !== "object") return;
  const node = value as Record<string, unknown>;
  if (node.type && !expressionTypes.has(String(node.type))) throw new Error("Unsupported SQL expression.");
  if (node.type === "call") {
    const fn = node.function as { schema?: string; name: string };
    if (fn.schema || !allowedFunctions.has(fn.name)) throw new Error("This SQL function is unavailable.");
  }
  if ((node.type === "binary" || node.type === "unary") &&
      (node.opSchema || !allowedOperators.has(String(node.op).toUpperCase()))) {
    throw new Error("This SQL operator is unavailable.");
  }
  Object.values(node).forEach(checkExpressionTree);
}

export function validateReportingQuery(query: string) {
  if (query.length > 4000) throw new Error("Queries can be up to 4,000 characters.");
  const statements = parse(query);
  const statement = statements[0];
  if (statements.length !== 1 || statement.type !== "select" ||
      Object.keys(statement).some(key => !selectFields.has(key))) {
    throw new Error("Enter one SELECT query against a reporting view.");
  }

  const source = statement.from?.[0];
  if (statement.from?.length !== 1 || source?.type !== "table" ||
      source.name.schema !== "welp_reporting" || !allowedViews.has(source.name.name) ||
      Object.keys(source).some(key => key !== "type" && key !== "name")) {
    throw new Error("Choose one view from welp_reporting.");
  }

  const { type, from, ...expressions } = statement;
  checkExpressionTree(expressions);
  return toSql.statement(statement);
}

export async function runReportingQuery(query: string) {
  const selection = validateReportingQuery(query);
  const sql = reportingConnection();
  const [ , rows] = await sql.transaction([
    sql("SET LOCAL statement_timeout = '5s'", []),
    sql("SELECT * FROM (" + selection + ") AS results LIMIT 201", []),
  ], { readOnly: true });
  return { rows: rows.slice(0, 200), truncated: rows.length > 200 };
}
