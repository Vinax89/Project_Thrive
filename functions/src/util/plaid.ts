import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';
export function plaidClient(env:'sandbox'|'development'|'production'='sandbox'){
  const cfg = new Configuration({ basePath: PlaidEnvironments[env] });
  return new PlaidApi(cfg);
}
