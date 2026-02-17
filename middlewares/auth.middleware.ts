import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface JwtPayload {
  sub?: string;
  id?: string;
  userId?: string;
  organisation?: string;
  role?: string;
  email?: string;
}

export const isAuthenticated = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const cookieToken = req.cookies?.webSessionToken;
    const authHeader = req.headers?.authorization || req.headers?.Authorization;

    let token: string | null = null;

    if (cookieToken) token = cookieToken;
    else if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ success: false, message: 'Server misconfiguration' });
    }

    let decoded: JwtPayload;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET) as JwtPayload;
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    const memberId = decoded.sub || decoded.id || decoded.userId;
    const organisation = decoded.organisation;

    if (!memberId || !organisation) {
      return res.status(401).json({ success: false, message: 'Invalid token payload' });
    }

    // attach only what candidate-service needs
    req.user = {
      id: memberId,
      organisation,
      role: decoded.role,
      email: decoded.email,
    };

    req.memberId = memberId;
    req.token = token;

    next();
  } catch {
    res.status(401).json({ success: false, message: 'Unauthorized' });
  }
};
