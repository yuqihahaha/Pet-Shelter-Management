const oracledb = require("oracledb");
const loadEnvFile = require("./utils/envUtil");

const envVariables = loadEnvFile("./.env");

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER.trim(),
    password: envVariables.ORACLE_PASS.trim(),
    connectString: `${envVariables.ORACLE_HOST.trim()}:${envVariables.ORACLE_PORT.trim()}/${envVariables.ORACLE_DBNAME.trim()}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

/**
 * This function was obtained from the sample js + oracle code. 
 * It initializes the connection pool by creating a pool on oracledb.
 */
// initialize connection pool
async function initializeConnectionPool() {
  try {
    await oracledb.createPool(dbConfig);
    console.log("Connection pool started");
  } catch (err) {
    console.error("Initialization error: " + err.message);
  }
}

/**
 * This function was obtained from the sample js + oracle code.
 * It closes the connection pool upon termination of the program. 
 */
async function closePoolAndExit() {
  console.log("\nTerminating");
  try {
    await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
    console.log("Pool closed");
    process.exit(0);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

initializeConnectionPool();
process.once("SIGTERM", closePoolAndExit).once("SIGINT", closePoolAndExit);

/**
 * Wrapper to manage OracleDB actions, simplifying connection handling.
 * @param {*} action 
 * @returns
 * 
 * @remarks this function was obtained from the js + oracle sample code.
 */
async function withOracleDB(action) {
  let connection;
  try {
    connection = await oracledb.getConnection(); // Gets a connection from the default pool
    return await action(connection);
  } catch (err) {
    console.error(err);
    throw err;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
}

/**
 * tests connection with the database. 
 * @returns boolean
 * 
 * @remarks this function was kept from the sample js + oracle code, as
 *          it simply obtains the connection between backend and database.
 */
async function testOracleConnection() {
  return await withOracleDB(async (connection) => {
    return true;
  }).catch(() => {
    return false;
  });
}

// Below are core functions of our project, written with references to the sample js + oracle program. 
async function fetchPettableFromDb() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute
    ("SELECT PID, Name, Age, Breed, OverallHealth, AdoptionFee, ShelterAddress, TO_CHAR(IntakeDate, 'YYYY-MM-DD') AS IntakeDate, AID, TO_CHAR(AdoptionDate, 'YYYY-MM-DD') AS AdoptionDate FROM Pets");
    return result.rows;
  }).catch(() => {
    return []; 
  });
}

async function fetchRecordTableFromDb(RID, RecordDate, Vaccine, DiseaseName, PID) {
  return await withOracleDB(async (connection) => {
    let selectedCols = [];
    if (RID) selectedCols.push("RID");
    if (RecordDate) selectedCols.push("RecordDate");
    if (Vaccine) selectedCols.push("Vaccine");
    if (DiseaseName) selectedCols.push("DiseaseName");
    if (PID) selectedCols.push("PID");
    if (selectedCols.length === 0) return [];
    const query = `SELECT ${selectedCols.join(", ")} FROM HasMedicalRecords`;
    const result = await connection.execute(query);
    return result.rows;
  }).catch(() => {
    return [];
  });
}

async function insertPet(
  PID,
  Name,
  Age,
  Breed,
  OverallHealth,
  AdoptionFee,
  ShelterAddress,
  IntakeDate,
  AID,
  AdoptionDate
) {
  return await withOracleDB(async (connection) => {
    // Check that the pet ID doesn't already exist
    const petCheck = await connection.execute(
        `SELECT COUNT(*) FROM Pets WHERE PID = :PID`,
        [PID]
    );
    if (petCheck.rows[0][0] > 0) {
        throw new Error(
            "Pet ID entered: " + PID + " already exists in the Pets table, please enter a unique pet ID."
        )
    }

    // Check that the foreign keys exist in their parent tables
    if (Breed) {
      const breedCheck = await connection.execute(
        `SELECT COUNT(*) FROM BreedToSpecies WHERE UPPER(Breed) = UPPER(:Breed)`,
        [Breed]
      );
      if (breedCheck.rows[0][0] === 0) {
        throw new Error(
          "Breed entered: " + Breed + " does not exist in the BreedToSpecies table, please enter a valid breed."
        );
      }
    }

    const shelterCheck = await connection.execute(
      `SELECT COUNT(*) FROM Shelters WHERE ShelterAddress = :ShelterAddress`,
      [ShelterAddress]
    );
    if (shelterCheck.rows[0][0] === 0) {
      throw new Error(
        "Shelter entered: " + ShelterAddress +  " does not exist in the Shelters table, please enter a valid shelter."
      );
    }

    if ((AID && !AdoptionDate) || (AdoptionDate && !AID)) {
      throw new Error (
        "Adopter ID and Adoption Date must be both left empty or both filled out."
      );
    }

    if (AID) {
      const adopterCheck = await connection.execute(
        `SELECT COUNT(*) FROM Adopters WHERE AID = :AID`,
        [AID]
      );
      if (adopterCheck.rows[0][0] === 0) {
        throw new Error(
          "Adopter ID entered does not exist in the Adopters table, please enter a valid adopter."
        );
      }
    }

    const result = await connection.execute(
      `INSERT INTO Pets (PID, Name, Age, Breed, OverallHealth, AdoptionFee, ShelterAddress, IntakeDate, AID, AdoptionDate) VALUES (:PID, :Name, :Age, :Breed, :OverallHealth, :AdoptionFee, :ShelterAddress, TO_DATE(:IntakeDate, 'YYYY-MM-DD'), :AID, TO_DATE(:AdoptionDate, 'YYYY-MM-DD'))`,
      [
        PID,
        Name,
        Age,
        Breed,
        OverallHealth,
        AdoptionFee,
        ShelterAddress,
        IntakeDate,
        AID,
        AdoptionDate,
      ],
      { autoCommit: true }
    );

    return {success: result.rowsAffected && result.rowsAffected > 0};
  }).catch((err) => {
    console.log(err);
    return { success: false, message: err.message };
  });
}

async function selectAdopters(filters) {
  return await withOracleDB (async (connection) => {
    let selectQuery =  `
      SELECT * 
      FROM Adopters A
    `;
    let conditions = [];
    let params = {};
    let index = 0;

    while (filters[`attribute${index}`]) {
      const attribute = filters[`attribute${index}`];
      const operator = filters[`operator${index}`];
      const value = filters[`value${index}`];
      const connective = filters[`connective${index}`];
      const paramKey = `param${index}`;

      conditions.push(`A.${attribute} ${operator} :${paramKey}`);
      params[paramKey] = value;

      if (filters[`attribute${index + 1}`] && connective) {
        conditions.push(connective);
      }
      index++;
    }
    if (conditions.length > 0) {
      selectQuery += `WHERE ` + conditions.join(" ")
    }
    console.log("Query: ", selectQuery);

    const result = await connection.execute(selectQuery, params);
    console.log("result: ", result.rows);
    return result.rows;
  }).catch(() => {
    return [];
  });
}

async function joinPetAdopters(AgeOperator, Age, TypeOfHome, Occupation) {
  return await withOracleDB(async (connection) => {
    let joinQuery = `
      SELECT P.Name, P.Breed, B.CommonSpecies, A.AID
      FROM Adopters A, Pets P, BreedToSpecies B
      WHERE A.AID = P.AID AND P.Breed = B.Breed` ;
    let conditions = [];
    let params = {};

    if (Age && AgeOperator) {
      conditions.push(`A.Age ${AgeOperator} :Age`);
      params.Age = Age;
    }
    if (TypeOfHome) {
      conditions.push(`UPPER(A.TypeOfHome) = UPPER(:TypeOfHome)`);
      params.TypeOfHome = TypeOfHome;
    }
    if (Occupation) {
      conditions.push(`UPPER(A.Occupation) = UPPER(:Occupation)`);
      params.Occupation = Occupation;
    }

    if (conditions.length > 0) {
      joinQuery += ` AND ` + conditions.join(" AND ");
    }

    const result = await connection.execute(
      joinQuery, params
    );
    return result.rows;
  }).catch(() => {
    return [];
  });
}

async function updatePettable(PID, updatedFields) {
  return await withOracleDB(async (connection) => {

    // Check that the foreign keys exist in their parent tables
    if (updatedFields.Breed) {
      const breedCheck = await connection.execute(
        `SELECT COUNT(*) FROM BreedToSpecies WHERE UPPER(Breed) = UPPER(:Breed)`,
        { Breed: updatedFields.Breed }
      );
      if (breedCheck.rows[0][0] === 0) {
        throw new Error(
          `Breed entered (${updatedFields.Breed}) does not exist in the BreedToSpecies table, please enter a valid breed.`
        );
      }
    }

    if (updatedFields.ShelterAddress) {
      const shelterCheck = await connection.execute(
        `SELECT COUNT(*) FROM Shelters WHERE ShelterAddress = :ShelterAddress`,
        { ShelterAddress: updatedFields.ShelterAddress}
      );
      if (shelterCheck.rows[0][0] === 0) {
        throw new Error(
          "Shelter entered (" + updatedFields.ShelterAddress +  ") does not exist in the Shelters table, please enter a valid shelter."
        );
      }  
    }
    
    if ((updatedFields.AID === "" && updatedFields.AdoptionDate != "" || updatedFields.AdoptionDate === "" && updatedFields.AID != "")) {
      throw new Error (
        "Adopter ID and Adoption Date must be both left empty or both filled out."
      );
    }

    if (updatedFields.AID) {
      const adopterCheck = await connection.execute(
        `SELECT COUNT(*) FROM Adopters WHERE AID = :AID`,
        { AID: updatedFields.AID }
      );
      if (adopterCheck.rows[0][0] === 0) {
        throw new Error(
          "Adopter ID entered does not exist in the Adopters table, please enter a valid adopter."
        );
      }
    }

    const setClauses = [];
    const bindVars = {};
      
    Object.entries(updatedFields).forEach(([key, value], index) => {
      const bindKey = `val${index}`;

      // Format IntakeDate and AdoptionDate to be DATE
      if (['IntakeDate', 'AdoptionDate'].includes(key) && value) {
        setClauses.push(`${key} = TO_DATE(:${bindKey}, 'YYYY-MM-DD')`);
        bindVars[bindKey] = value;
      } else {
        setClauses.push(`${key} = :${bindKey}`);
        bindVars[bindKey] = value;
      }
    });
   
      
    bindVars.PID = PID; 
    const query = `UPDATE Pets SET ${setClauses.join(", ")} WHERE PID = :PID`;
    const result = await connection.execute(query, bindVars, { autoCommit: true });
      
    return result.rowsAffected && result.rowsAffected > 0;
  }).catch((error) => {
      console.error('Update failed:', error.message);
      throw error;
  });
}

async function deletePetFromDB(PID) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `DELETE FROM Pets WHERE PID = :PID`,
      [PID],
      { autoCommit: true }
    );

    return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function getPetsPerShelter(connection) {
  const result = await connection.execute(
    "SELECT s.Name, p.ShelterAddress, COUNT(*) AS Count FROM PETS p, SHELTERS s WHERE p.ShelterAddress = s.ShelterAddress GROUP BY p.ShelterAddress, s.Name");

  console.log("Raw DB result:", result);

  return result.rows.map(row => ({
    NAME: row[0],
    SHELTERADDRESS: row[1],
    COUNT: row[2],
  }));
}

async function getMostPopularBreed(connection) {
  const result = await connection.execute(`
    SELECT Breed, counts
    FROM (
      SELECT p.Breed AS Breed, COUNT(*) AS counts
      FROM Pets p, Adopters a
      WHERE p.AID = a.AID
      GROUP BY p.Breed
    )
    WHERE counts = (
      SELECT MAX(cnt)
      FROM (
        SELECT COUNT(*) AS cnt
        FROM Pets p2, Adopters a2
        WHERE p2.AID = a2.AID
        GROUP BY p2.Breed
      )
    )
  `);

  return result.rows.map(row => ({
    Breed: row[0],
    Count: row[1],
  }));
}

async function getTotalDonations(connection) {
  const result = await connection.execute(`
    SELECT SUM(d.TotalAmount) FROM DONORS d
  `);
  return { total: result.rows[0][0] || 0 };
}

async function getHonorableDonors(connection) {
  const result = await connection.execute(`
    SELECT d1.Name
    FROM DONORS d1
    WHERE d1.DID IN (
      SELECT d.DID
      FROM Donates d, Donors dd
      WHERE d.DID = dd.DID
      GROUP BY d.DID
      HAVING COUNT(*) > 3
    )
  `);
  return result.rows.map(row => row[0]);
}

async function getDonorsAllShelters(connection) {
  const result = await connection.execute(`
    SELECT d.Name
    FROM Donors d
    WHERE NOT EXISTS (
      SELECT ShelterAddress
      FROM Shelters
      MINUS
      SELECT ShelterAddress
      FROM Donates
      WHERE Donates.DID = d.DID
    )
  `);

  return result.rows.map(row => row[0]);
}

module.exports = {
  testOracleConnection,
  insertPet,
  fetchPettableFromDb,
  fetchRecordTableFromDb,
  updatePettable,
  deletePetFromDB,
  joinPetAdopters,
  getPetsPerShelter,
  selectAdopters,
  withOracleDB,
  getMostPopularBreed,
  getTotalDonations,
  getHonorableDonors,
  getDonorsAllShelters
};