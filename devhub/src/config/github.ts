import { AuthorizationCode } from 'simple-oauth2';


const gitubOAuth = new AuthorizationCode({
  client: {
    id: process.env.GITHUB_CLIENT_ID as string,
    secret: process.env.GITHUB_CLIENT_SECRET as string,
  },
  auth: {
    tokenHost: 'https://github.com',
    tokenPath: '/login/oauth/access_token',
    authorizePath: '/login/oauth/authorize',
  },
});

export default gitubOAuth;