// method.js
export const allowMethod = (method) => {
  return (req, res, next) => {
    if (req.method !== method) {
      return res
        .status(405)
        .json({ status: "error", message: `Only ${method} method is allowed` });
    }
    next();
  };
};
