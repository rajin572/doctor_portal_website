export interface IJwtPayload {
  userId: string;
  role: string;
  fullName: string;
  email: string;
  iat: number;
  exp: number;
}
