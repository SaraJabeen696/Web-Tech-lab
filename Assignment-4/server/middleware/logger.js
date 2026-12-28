
module.exports = function logger(req, res, next) {
    const start = Date.now();
    const requestPath = req.path;
    res.on("finish", () => {
        console.log(req.method, requestPath, res.statusCode, (Date.now() - start) + "ms");
    });
    next();
};
