import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  
  if (!token) return res.status(401).json({ error: "Token missing" });

  try {
    // Samakan SECRET dengan yang dipakai saat login (punya default "RAHASIA")
    const secret = process.env.JWT_SECRET || "RAHASIA";
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}
