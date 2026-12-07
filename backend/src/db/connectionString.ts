const IDENTIFIER = /^[a-z_][a-z0-9_]*$/;

export function assertIdentifier(name: string): string {
  if (!IDENTIFIER.test(name)) {
    throw new Error(`Invalid database identifier: ${name}`);
  }
  return name;
}

export function withDatabase(connectionString: string, database: string): string {
  const url = new URL(connectionString);
  url.pathname = `/${assertIdentifier(database)}`;
  return url.toString();
}

export function databaseName(connectionString: string): string {
  const url = new URL(connectionString);
  return assertIdentifier(decodeURIComponent(url.pathname.replace(/^\//, "")));
}
