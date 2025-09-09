import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
const sm = new SecretManagerServiceClient();
export async function readSecret(name:string){
  const [v] = await sm.accessSecretVersion({ name });
  return v.payload?.data?.toString('utf8') ?? '';
}
