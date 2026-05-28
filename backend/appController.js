const express = require("express");
const appService = require("./appService");
const { getPetsPerShelter } = require('./appService');

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get("/check-db-connection", async (req, res) => {
  const isConnect = await appService.testOracleConnection();
  if (isConnect) {
    res.send("connected");
  } else {
    res.send("unable to connect");
  }
}); 

router.post("/insert-pet", async (req, res) => {
  try {
    const {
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
    } = req.body;
    const insertResult = await appService.insertPet(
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
    );
    if (insertResult.success) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: insertResult.message });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
});

router.get("/pettable", async (req, res) => {
  const tableContent = await appService.fetchPettableFromDb();
  res.json({ data: tableContent });
});

router.get("/recordtable", async (req, res) => {
  const { RID, RecordDate, Vaccine, DiseaseName, PID } = req.query;
  const tableContent = await appService.fetchRecordTableFromDb(RID, RecordDate, Vaccine, DiseaseName, PID);
  res.json({ success: true, data: tableContent });
});

router.post("/update-pettable", async (req, res) => {
  try {
    const { PID, updatedFields } = req.body;

    if (!PID || Object.keys(updatedFields).length === 0) {
      return res.status(400).json({ success: false, message: "Invalid update request" });
    }

    const updateResult = await appService.updatePettable(PID, updatedFields);
    if (updateResult) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: updateResult.message });
    }
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/deletePet", async (req, res) => {
  const { PID } = req.body;
  const deleteResult = await appService.deletePetFromDB(PID);
  if (deleteResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false, message: "Failed to delete pet" });
  }
});

router.get("/select-adopters", async (req, res) => {
  try {
    const filters = req.query;
    const selectResult = await appService.selectAdopters(filters);
    res.json({ data: selectResult });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Service Errror"});
  }
});
router.get("/join-pet-adopters", async (req, res) => {
  const {
    AgeOperator, Age, TypeOfHome, Occupation
  } = req.query;
  const joinResult = await appService.joinPetAdopters(AgeOperator, Age, TypeOfHome, Occupation);
  res.json({ data: joinResult });
});

router.get('/funfact/pets-per-shelter', async (req, res) => {
  try {
    const data = await appService.withOracleDB(appService.getPetsPerShelter);
    res.json(data);
  } catch (error) {
    console.error('Error fetching pets per shelter:', error);
    res.status(500).send('Server Error');
  }
});

router.get('/funfact/most-popular-breed', async (req, res) => {
  try {
    const result = await appService.withOracleDB(appService.getMostPopularBreed);
    res.json(result);
  } catch (error) {
    console.error('Error fetching most popular breed:', error);
    res.status(500).send('Server Error');
  }
});

router.get('/funfact/total-donations', async (req, res) => {
  try {
    const data = await appService.withOracleDB(appService.getTotalDonations);
    res.json(data);
  } catch (error) {
    console.error('Error fetching total donations:', error);
    res.status(500).send('Server Error');
  }
});

router.get('/honorable-donors', async (req, res) => {
  try {
    const data = await appService.withOracleDB(appService.getHonorableDonors);
    res.json(data);
  } catch (error) {
    console.error('Error fetching honorable donors:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/donors-all-shelters', async (req, res) => {
  try {
    const data = await appService.withOracleDB(appService.getDonorsAllShelters);
    res.json(data);
  } catch (error) {
    console.error('Error fetching donors who donated to all shelters:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;