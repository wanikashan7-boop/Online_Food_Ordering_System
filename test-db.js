const { poolPromise } = require("./db");

async function testDatabase() {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(
            "SELECT * FROM Products"
        );

        console.log("Database Test Successful!");
        console.log(result.recordset);

    } catch (error) {
        console.log("Database Error:", error.message);
    }

    process.exit();
}

testDatabase();