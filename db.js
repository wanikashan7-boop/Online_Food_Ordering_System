
const sql = require("mssql/msnodesqlv8");

const config = {
    server: "DESKTOP-S4AS94C",
    database: "OnlineFoodSystem",
    driver: "ODBC Driver 18 for SQL Server",
    options: {
        trustedConnection: true,
        encrypt: false,
        trustServerCertificate: true
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log("SQL Server Connected Successfully!");
        return pool;
    })
    .catch(error => {
        console.log("Connection Error:", error.message);
        throw error;
    });

module.exports = { sql, poolPromise };
