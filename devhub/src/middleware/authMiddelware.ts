import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

const issuer = 'devhub-backend';
const audience = 'devhub-backend';

declare global {
  namespace Express {
    interface Request {
      userId: string;
      name: string;
    }
  }
}

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    // To get the route of the request in Express, you can use req.route (for path) or req.originalUrl (for full URL).
    // Example: Log the route information.

    let token = null;
    console.log('Requested route:', req.route ? req.route.path : req.originalUrl);
    if (req.route?.path.includes('callback')) {
      const { state } = req.query;
      const { token: tokenData } = JSON.parse(state as string);
      console.log('TOKEN DATA', tokenData);
      token = tokenData;
    } else {
      token = req.headers.authorization?.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string, {
      issuer,
      audience,
    }) as JwtPayload;

    if (!decoded) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (decoded.exp && decoded.exp < Date.now() / 1000) {
      return res.status(401).json({ error: 'Token expired' });
    }

    req.userId = decoded.id;
    req.name = decoded.name;
    // req.headers.authorization?.split(' ')[1];

    next();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export default authMiddleware;
