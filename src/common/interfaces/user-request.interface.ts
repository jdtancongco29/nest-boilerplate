import { Request } from 'express';

export interface UserPayload {
  id: string;
  email: string;
  roles: string[];
}

export interface UserRequest extends Request {
  user: UserPayload;
}
