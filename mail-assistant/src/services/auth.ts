import { createNestablePublicClientApplication, type IPublicClientApplication } from "@azure/msal-browser";
import { ENTRA_CLIENT_ID, ENTRA_TENANT_ID } from "./config";

/**
 * Nested App Authentication (NAA): Microsoft's recommended SSO for Office add-ins.
 * The token is brokered by Outlook itself, so the user signs in once with their
 * normal BDO identity (MFA / Conditional Access still apply). No secrets in the client.
 */
let pca: Promise<IPublicClientApplication> | null = null;

function client(): Promise<IPublicClientApplication> {
  if (!ENTRA_CLIENT_ID) throw new Error("VITE_ENTRA_CLIENT_ID is not set — see README 'Entra app registration'.");
  pca ??= createNestablePublicClientApplication({
    auth: {
      clientId: ENTRA_CLIENT_ID,
      authority: `https://login.microsoftonline.com/${ENTRA_TENANT_ID}`,
    },
  });
  return pca;
}

export async function getAccessToken(scopes: string[]): Promise<string> {
  const app = await client();
  try {
    return (await app.acquireTokenSilent({ scopes })).accessToken;
  } catch {
    return (await app.acquireTokenPopup({ scopes })).accessToken;
  }
}
