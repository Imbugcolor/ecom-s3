// auth.js
export const checkAuth = (expectedToken) => {
  return (req, res, next) => {
    const authHeader = req.headers["authorization"] || "";
    if (authHeader !== `Bearer ${expectedToken}`) {
      return res.status(401).json({ status: "error", message: "Unauthorized" });
    }
    next();
  };
};
