DROP TABLE Owners;
DROP TABLE Finders;
DROP TABLE Reports;
DROP TABLE LostFoundUsers;
DROP TABLE Donates;
DROP TABLE Donors;
DROP TABLE HasMedicalRecords;
DROP TABLE Verifies;
DROP TABLE Receives;
DROP TABLE FosterCare;
DROP TABLE TypePurpose;
DROP TABLE Pets;
DROP TABLE HasInterviews;
DROP TABLE Shelters;
DROP TABLE BreedToSpecies;
DROP TABLE Adopters;


CREATE TABLE Adopters (
	AID			INTEGER,
	Address		VARCHAR2(80),
	Phone		VARCHAR2(15),
	Email		VARCHAR2(60),
	Name		VARCHAR2(20),
	Age			INTEGER,
	TypeOfHome	VARCHAR2(30),
	Occupation	VARCHAR2(30),
	Preference	VARCHAR2(80),
	PRIMARY KEY (AID)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Adopters TO public;

CREATE TABLE BreedToSpecies (
	Breed			VARCHAR2(30),		
	CommonSpecies	VARCHAR2(30),
	PRIMARY KEY (Breed)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON BreedToSpecies TO public;

CREATE TABLE Shelters (
	ShelterAddress	VARCHAR2(80),
	Name			VARCHAR2(80),
	Phone			VARCHAR2(15),
	Email			VARCHAR2(30),
	PRIMARY KEY (ShelterAddress)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Shelters TO public;

CREATE TABLE HasInterviews (
	AID					INTEGER,
	InterviewNumber		INTEGER,
	Rating				INTEGER,
	InterviewDate		DATE,
	PRIMARY KEY (AID, InterviewNumber),
	CHECK (Rating > 0 AND Rating <= 5),
	FOREIGN KEY (AID) REFERENCES Adopters
		-- ON UPDATE CASCADE,
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON HasInterviews TO public;

CREATE TABLE Pets (
	PID				INTEGER,
	Name			VARCHAR2(30),
	Age				INTEGER,
	Breed			VARCHAR2(30),
	OverallHealth	INTEGER,
	AdoptionFee		NUMBER(10, 2),
	ShelterAddress	VARCHAR2(80) NOT NULL,
	IntakeDate		DATE,
	AID				INTEGER,
	AdoptionDate	DATE,
	PRIMARY KEY (PID),
	CHECK (Age >= 0),
	CHECK (PID > 0),
	CHECK (AdoptionDate >= IntakeDate),
	CHECK (AdoptionFee >= 0), 
	CHECK (OverallHealth > 0 AND OverallHealth <= 5),
	FOREIGN KEY (AID) REFERENCES Adopters 
		ON DELETE CASCADE,
	FOREIGN KEY (ShelterAddress) REFERENCES Shelters
		--ON UPDATE CASCADE,
        ON DELETE CASCADE,
	FOREIGN KEY (Breed) REFERENCES BreedToSpecies 
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Pets TO public;


CREATE TABLE TypePurpose (
	Type		VARCHAR2(30),
	Purpose		VARCHAR2(30),
	PRIMARY KEY (Type)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON TypePurpose TO public;

CREATE TABLE FosterCare (
	Type			VARCHAR2(30),
	FosterAddress	VARCHAR2(80),
	Notes			VARCHAR2(150),
	PRIMARY KEY (Type, FosterAddress),
	FOREIGN KEY (Type) REFERENCES TypePurpose
 		--ON UPDATE CASCADE
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON FosterCare TO public;

CREATE TABLE Receives (
	Type			VARCHAR2(30),
	FosterAddress	VARCHAR2(80),
	PID				INTEGER,
	StartDate 		DATE,
	EndDate 		DATE,
	PRIMARY KEY (Type, FosterAddress, PID),
	FOREIGN KEY (Type, FosterAddress) REFERENCES FosterCare (Type, FosterAddress)
		--ON UPDATE CASCADE
		ON DELETE CASCADE,
	FOREIGN KEY (PID) REFERENCES Pets 
		--ON UPDATE CASCADE
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Receives TO public;

CREATE TABLE Verifies (
	Type			VARCHAR2(30),
	FosterAddress	VARCHAR2(80),
	ShelterAddress	VARCHAR2(80),
	VerifyDate		DATE,
	PRIMARY KEY (Type, FosterAddress, ShelterAddress),
	FOREIGN KEY (Type, FosterAddress) REFERENCES FosterCare (Type, FosterAddress) 
		-- ON UPDATE CASCADE
		ON DELETE CASCADE,
	FOREIGN KEY (ShelterAddress) REFERENCES Shelters 
		-- ON UPDATE CASCADE
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Verifies TO public;

CREATE TABLE HasMedicalRecords (
	RID			INTEGER,
	RecordDate		DATE,
	Vaccine		VARCHAR2(30),
	DiseaseName	VARCHAR2(30),
	PID			INTEGER	NOT NULL,
	PRIMARY KEY (RID),
	FOREIGN KEY (PID) REFERENCES Pets 
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON HasMedicalRecords TO public;

CREATE TABLE Donors (
	DID				INTEGER,
	Name			VARCHAR2(15),
	TotalAmount		NUMBER(10, 2),
	BillingAddress	VARCHAR2(80),
	PRIMARY KEY (DID)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Donors TO public;

CREATE TABLE Donates (
	ShelterAddress	VARCHAR2(80),
	DID				INTEGER,
	Amount			NUMBER(10, 2),
	DonationDate	DATE,
	PRIMARY KEY (ShelterAddress, DID, DonationDate),
	FOREIGN KEY (ShelterAddress) REFERENCES Shelters
		ON DELETE CASCADE,
		-- ON UPDATE CASCADE
	FOREIGN KEY (DID) REFERENCES Donors 
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Donates TO public;

CREATE TABLE LostFoundUsers (
	UserID		INTEGER,
	Name		VARCHAR2(15),
	Email		VARCHAR2(30),
	Phone		VARCHAR2(15),
	PRIMARY KEY (UserID)	
);
GRANT SELECT, INSERT, UPDATE, DELETE ON LostFoundUsers TO public;

CREATE TABLE Reports (
	PID				INTEGER,
	ShelterAddress	VARCHAR2(80),
	UserID			INTEGER	DEFAULT 0,
	ReportDate		DATE,
	LostOrFound		VARCHAR2(5),
	PRIMARY KEY (PID, ShelterAddress, UserID, LostOrFound),
	FOREIGN KEY (PID) REFERENCES Pets
		ON DELETE CASCADE,
		-- ON UPDATE NO ACTION,
	FOREIGN KEY (ShelterAddress) REFERENCES Shelters
		ON DELETE CASCADE,
		-- ON UPDATE CASCADE,
	FOREIGN KEY (UserID) REFERENCES LostFoundUsers 
		ON DELETE CASCADE
		-- ON UPDATE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Reports TO public;

CREATE TABLE Finders (
	UserID		INTEGER,
	FID			INTEGER	UNIQUE,
	PRIMARY KEY (UserID),
	FOREIGN KEY (UserID) REFERENCES LostFoundUsers 
		-- ON UPDATE CASCADE
		ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Finders TO public;

CREATE TABLE Owners (
	UserID			INTEGER,
	OID				INTEGER	UNIQUE,
	Address			VARCHAR2(80),
	LocationLost	VARCHAR2(80),
	RewardAmount	NUMBER(10, 2),
	PRIMARY KEY (UserID),
	FOREIGN KEY (UserID) REFERENCES LostFoundUsers 
		-- ON UPDATE CASCADE
        ON DELETE CASCADE	
);
GRANT SELECT, INSERT, UPDATE, DELETE ON Owners TO public;

-- Adopters (AID, Address, Phone, Email, Name, Preference):
INSERT INTO Adopters (AID, Address, Phone, Email, Name, Age, TypeOfHome, Occupation, Preference) VALUES (100, '12830 96 Ave, Surrey, BC V3V 6A8, Canada', '7782223332', 'yuqi@gmail.com', 'Yuqi', 21, 'House', 'Software Developer', 'Golden Doodles!');
INSERT INTO Adopters (AID, Address, Phone, Email, Name, Age, TypeOfHome, Occupation, Preference) VALUES (101, '10642 King George Blvd, Surrey, BC V3T 2X3, Canada', '7782223333', 'allan@gmail.com', 'Allan', 20, 'Townhouse', 'Firmware Engineer', 'Cats');
INSERT INTO Adopters (AID, Address, Phone, Email, Name, Age, TypeOfHome, Occupation, Preference) VALUES (102, '8030 Anderson Rd, Richmond, BC V6Y 2C5, Canada', '6042132134', 'annan@gmail.com', 'Lucas', 21, 'House', 'Accountant', 'Something masculine');
INSERT INTO Adopters (AID, Address, Phone, Email, Name, Age, TypeOfHome, Occupation, Preference) VALUES (103, '11080 198 St, Langley City, BC V3A 7C7, Canada', '2364373737', 'vianne@gmail.com', 'Vianne', 20, 'Condo', 'Software Developer', '');
INSERT INTO Adopters (AID, Address, Phone, Email, Name, Age, TypeOfHome, Occupation, Preference) VALUES (104, '8030 Anderson Rd, Richmond, BC V6Y 2C5, Canada', '6043032392', 'kathy@gmail.com', 'Kathy', 19, 'Condo', 'Software Developer', 'Golden Retriever');

-- BreedToSpecies (Breed, CommonSpecies):
INSERT INTO BreedToSpecies (Breed, CommonSpecies) VALUES ('Golden Retriever', 'Dog');
INSERT INTO BreedToSpecies (Breed, CommonSpecies) VALUES ('Husky', 'Dog');
INSERT INTO BreedToSpecies (Breed, CommonSpecies) VALUES ('Golden Doodle', 'Dog');
INSERT INTO BreedToSpecies (Breed, CommonSpecies) VALUES ('British Shorthair', 'Cat');
INSERT INTO BreedToSpecies (Breed, CommonSpecies) VALUES ('American Shorthair', 'Cat');

-- Shelters (ShelterAddress, Name, Phone, Email):
INSERT INTO Shelters (ShelterAddress, Name, Phone, Email) VALUES ('1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 'Vancouver Shelter', '7786466666', 'vancouvershelter@gmail.com');
INSERT INTO Shelters (ShelterAddress, Name, Phone, Email) VALUES ('500 Mariner Wy, Coquitlam, BC V3K 7B6, Canada', 'Coquitlam Shelter', '6042003838', 'coquitlamshelter@gmail.com');
INSERT INTO Shelters (ShelterAddress, Name, Phone, Email) VALUES ('17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 'Surrey Shelter', '6043033333', 'surreyshelter@gmail.com');
INSERT INTO Shelters (ShelterAddress, Name, Phone, Email) VALUES ('8050 Anderson Rd, Richmond, BC V6Y 2C5, Canada', 'Richmond Shelter', '6043032222', 'richmondshelter@gmail.com');
INSERT INTO Shelters (ShelterAddress, Name, Phone, Email) VALUES ('5680 198 St, Langley City, BC V3A 7C7, Canada', 'Langley Shelter', '6042022224', 'langleyshelter@gmail.com');

-- Pets(PID, Age, Name, Breed, OverallHealth, AdoptionDate, Fee, ShelterDate, AID, ShelterAddress):
INSERT INTO Pets (PID, Name, Age, Breed, OverallHealth, AdoptionFee, ShelterAddress, IntakeDate, AID, AdoptionDate) VALUES (100, 'Naicha', 9, 'Golden Doodle', 5, 300.00, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', DATE '2018-01-08', 100, DATE '2018-01-09');
INSERT INTO Pets (PID, Name, Age, Breed, OverallHealth, AdoptionFee, ShelterAddress, IntakeDate, AID, AdoptionDate) VALUES (101, 'Puff', 8, 'British Shorthair', 5, 100.00, '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', DATE '2018-02-09', 101, DATE '2019-01-23');
INSERT INTO Pets (PID, Name, Age, Breed, OverallHealth, AdoptionFee, ShelterAddress, IntakeDate, AID, AdoptionDate) VALUES (102, 'Gunman333', 6, 'Husky', 5, 300.00, '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', DATE '2020-11-09', 102, DATE '2021-03-21');
INSERT INTO Pets (PID, Name, Age, Breed, OverallHealth, AdoptionFee, ShelterAddress, IntakeDate, AID, AdoptionDate) VALUES (103, 'Fluffy', 7, 'Golden Doodle', 5, 300.0, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', DATE '2020-01-09', 103, DATE '2021-05-08');
INSERT INTO Pets (PID, Name, Age, Breed, OverallHealth, AdoptionFee, ShelterAddress, IntakeDate, AID, AdoptionDate) VALUES (104, 'Fiffy', 2, 'Golden Retriever', 5, 300.0, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', DATE '2024-03-19', 104, DATE '2024-05-23');

-- HasInterviews (AID, AdoptionNumber, Status, Date):
INSERT INTO HasInterviews (AID, InterviewNumber, Rating, InterviewDate) VALUES (100, 1, 5, DATE '2018-01-06');
INSERT INTO HasInterviews (AID, InterviewNumber, Rating, InterviewDate) VALUES (101, 1, 4, DATE '2018-11-15');
INSERT INTO HasInterviews (AID, InterviewNumber, Rating, InterviewDate) VALUES (102, 1, 2, DATE '2020-11-15');
INSERT INTO HasInterviews (AID, InterviewNumber, Rating, InterviewDate) VALUES (102, 2, 2, DATE '2020-12-15');
INSERT INTO HasInterviews (AID, InterviewNumber, Rating, InterviewDate) VALUES (102, 3, 4, DATE '2021-01-12');
INSERT INTO HasInterviews (AID, InterviewNumber, Rating, InterviewDate) VALUES (103, 1, 5, DATE '2021-03-01');
INSERT INTO HasInterviews (AID, InterviewNumber, Rating, InterviewDate) VALUES (104, 1, 5, DATE '2024-03-01');

-- TypePurpose (Type, Purpose): 
INSERT INTO TypePurpose (Type, Purpose) VALUES ('Dental Hygiene', 'Animal Well-being');
INSERT INTO TypePurpose (Type, Purpose) VALUES ('Fur Conditioning', 'Beauty');
INSERT INTO TypePurpose (Type, Purpose) VALUES ('Weight Control', 'Animal Well-being');
INSERT INTO TypePurpose (Type, Purpose) VALUES ('Quarantine', 'Disease Control');
INSERT INTO TypePurpose (Type, Purpose) VALUES ('Operation Recovery', 'Animal Well-being');
INSERT INTO TypePurpose (Type, Purpose) VALUES ('General Fostering', 'General');

-- FosterCare (Type, FosterAddress, Notes):
INSERT INTO FosterCare (Type, FosterAddress, Notes) VALUES ('Dental Hygiene', '10310 152 St, Surrey, BC V3R 4G8, Canada', NULL);
INSERT INTO FosterCare (Type, FosterAddress, Notes) VALUES ('Weight Control', '10310 152 St, Surrey, BC V3R 4G8, Canada', NULL);
INSERT INTO FosterCare (Type, FosterAddress, Notes) VALUES ('Quarantine', '10310 152 St, Surrey, BC V3R 4G8, Canada', NULL);
INSERT INTO FosterCare (Type, FosterAddress, Notes) VALUES ('Weight Control', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', NULL);
INSERT INTO FosterCare (Type, FosterAddress, Notes) VALUES ('Quarantine', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', 'One pet at a time');

-- Receives(Type, FosterAddress, PID, StartDate, EndDate):
INSERT INTO Receives (Type, FosterAddress, PID, StartDate, EndDate) VALUES ('Weight Control', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', 100, DATE '2020-02-03', DATE '2020-06-03');
INSERT INTO Receives (Type, FosterAddress, PID, StartDate, EndDate) VALUES ('Quarantine', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', 100, DATE '2023-07-01', DATE '2023-11-03');
INSERT INTO Receives (Type, FosterAddress, PID, StartDate, EndDate) VALUES ('Weight Control', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', 101, DATE '2020-02-03', DATE '2020-06-03');
INSERT INTO Receives (Type, FosterAddress, PID, StartDate, EndDate) VALUES ('Quarantine', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', 102, DATE '2020-02-03', DATE '2020-06-03');
INSERT INTO Receives (Type, FosterAddress, PID, StartDate, EndDate) VALUES ('Weight Control', '10310 152 St, Surrey, BC V3R 4G8, Canada', 103, DATE '2021-04-03', DATE '2021-06-03');

-- Verifies (Type, FosterAddress, ShelterAddress, Date):
INSERT INTO Verifies (Type, FosterAddress, ShelterAddress, VerifyDate) VALUES ('Weight Control', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', DATE '2019-03-02');
INSERT INTO Verifies (Type, FosterAddress, ShelterAddress, VerifyDate) VALUES ('Quarantine', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', DATE '2019-03-02');
INSERT INTO Verifies (Type, FosterAddress, ShelterAddress, VerifyDate) VALUES ('Weight Control', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', '500 Mariner Wy, Coquitlam, BC V3K 7B6, Canada', DATE '2020-01-02');
INSERT INTO Verifies (Type, FosterAddress, ShelterAddress, VerifyDate) VALUES ('Quarantine', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', '500 Mariner Wy, Coquitlam, BC V3K 7B6, Canada', DATE '2020-01-02');
INSERT INTO Verifies (Type, FosterAddress, ShelterAddress, VerifyDate) VALUES ('Weight Control', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', DATE '2019-03-02');
INSERT INTO Verifies (Type, FosterAddress, ShelterAddress, VerifyDate) VALUES ('Quarantine', '418 Willingdon Ave, Burnaby, BC V5C 5G4, Canada', '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', DATE '2019-03-02');

-- HasMedicalRecords (RID, Date, Vaccine, DiseaseName, PID):
INSERT INTO HasMedicalRecords (RID, RecordDate, Vaccine, DiseaseName, PID) VALUES (100, DATE '2020-01-01', 'CanineGuard', 'Canine Parvovirus', 100);
INSERT INTO HasMedicalRecords (RID, RecordDate, Vaccine, DiseaseName, PID) VALUES (101, DATE '2021-01-01', 'CanineGuard', 'Canine Parvovirus', 101);
INSERT INTO HasMedicalRecords (RID, RecordDate, Vaccine, DiseaseName, PID) VALUES (102, DATE '2021-01-01', 'EquiFlu', 'Equine Influenza', 101);
INSERT INTO HasMedicalRecords (RID, RecordDate, Vaccine, DiseaseName, PID) VALUES (103, DATE '2021-04-01', 'CanineGuard', 'Canine Parvovirus', 100);
INSERT INTO HasMedicalRecords (RID, RecordDate, Vaccine, DiseaseName, PID) VALUES (104, DATE'2022-01-01', 'EquiFlu', 'Equine Influenza', 102);
INSERT INTO HasMedicalRecords (RID, RecordDate, Vaccine, DiseaseName, PID) VALUES (105, DATE '2023-07-01', 'CanineGuard', 'Canine Parvovirus', 100);

-- Donors (DID,  Name, TotalAmount, BillingAddress):
INSERT INTO Donors (DID,  Name, TotalAmount, BillingAddress) VALUES (100, 'John', 10000.00, '3976 Hastings St, Burnaby, BC V5C 6C1, Canada');
INSERT INTO Donors (DID,  Name, TotalAmount, BillingAddress) VALUES (101, 'Lisa', 210000.00, '1608 W 5th Ave, Vancouver, BC V6J 1N8, Canada');
INSERT INTO Donors (DID,  Name, TotalAmount, BillingAddress) VALUES (102, 'PowerMan258', 0.01, '12-8465 Harvard Pl, Chilliwack, BC V2P 7Z5, Canada');
INSERT INTO Donors (DID,  Name, TotalAmount, BillingAddress) VALUES (103, 'John', 80000.00, '1608 W 5th Ave, Vancouver, BC V6J 1N8, Canada');
INSERT INTO Donors (DID,  Name, TotalAmount, BillingAddress) VALUES (104, 'Kevin', 10000.00, '4700 N Island Hwy, Nanaimo, BC V9T 1W6, Canada');

-- Donates(ShelterAddress, DID, Amount, Date):
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 100, 10000.00, DATE '2019-11-11');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 101, 30000.00, DATE '2020-04-10');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 102, 0.01, DATE '2021-04-01');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('500 Mariner Wy, Coquitlam, BC V3K 7B6, Canada', 101, 100000.00, DATE '2021-08-11');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 103, 20000.00, DATE '2021-09-01');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 104, 10000.00, DATE '2021-10-01');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 101, 30000.00, DATE '2020-04-13');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('8050 Anderson Rd, Richmond, BC V6Y 2C5, Canada', 101, 50000.00, DATE '2020-05-13');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 103, 20000.00, DATE '2021-09-03');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 103, 20000.00, DATE '2021-10-01');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 103, 20000.00, DATE '2021-11-01');
INSERT INTO Donates (ShelterAddress, DID, Amount, DonationDate) VALUES ('5680 198 St, Langley City, BC V3A 7C7, Canada', 101, 50000.00, DATE '2020-06-13');


-- LostFoundUsers (UID, Name, Email, Phone):
INSERT INTO LostFoundUsers (UserID, Name, Email, Phone) VALUES (100, 'Allan', 'allan@gmail.com', '7782223333');
INSERT INTO LostFoundUsers (UserID, Name, Email, Phone) VALUES (101, 'Yuqi', 'yuqi@gmail.com', '7782223332');
INSERT INTO LostFoundUsers (UserID, Name, Email, Phone) VALUES (102, 'Jerry', 'jerry@gmail.com', '2367778888');
INSERT INTO LostFoundUsers (UserID, Name, Email, Phone) VALUES (103, 'Lucas', 'annan@gmail.com', '6042132134');
INSERT INTO LostFoundUsers (UserID, Name, Email, Phone) VALUES (104, 'Jenna', 'jenna@gmail.com', NULL);
INSERT INTO LostFoundUsers (UserID, Name, Email, Phone) VALUES (105, 'Vianne', 'vianne@gmail.com', '2364373737');
INSERT INTO LostFoundUsers (UserID, Name, Email, Phone) VALUES (106, 'Gem', 'gem@gmail.com', NULL);

-- Reports (PID, ShelterAddress, UID, Date, Lost-Found):
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (100, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 101, DATE '2020-09-08', 'lost');
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (100, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 101, DATE '2020-09-10', 'found');
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (101, '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 105, DATE '2024-04-09', 'lost');	
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (101, '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 105, DATE '2024-04-23', 'found');
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (102, '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 106, DATE '2024-05-09', 'lost');	
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (102, '17944 Colebrook Rd, Surrey, BC V3Z 1C1, Canada', 106, DATE '2024-05-12', 'found');
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (103, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 100, DATE '2021-12-08', 'lost');
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (103, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 102, DATE '2021-12-12', 'found');
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (104, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 103, DATE '2025-01-02', 'lost');
INSERT INTO Reports (PID, ShelterAddress, UserID, ReportDate, LostOrFound) VALUES (104, '1156 Pacific Blvd, Vancouver, BC V6Z 2X7, Canada', 104, DATE '2025-01-04', 'found');

-- Finders (UID, FID): 
INSERT INTO Finders (UserID, FID) VALUES (101, 100);
INSERT INTO Finders (UserID, FID) VALUES (102, 101);
INSERT INTO Finders (UserID, FID) VALUES (104, 102);
INSERT INTO Finders (UserID, FID) VALUES (105, 103);
INSERT INTO Finders (UserID, FID) VALUES (106, 104);

-- Owners (UID, OID, Address, LocationLost, RewardAmount)
INSERT INTO Owners (UserID, OID, Address, LocationLost, RewardAmount) VALUES (100, 100, '10642 King George Blvd, Surrey, BC V3T 2X3, Canada', NULL, 200.00);
INSERT INTO Owners (UserID, OID, Address, LocationLost, RewardAmount) VALUES (101, 101, '12830 96 Ave, Surrey, BC V3V 6A8, Canada', 'King George sky train station', 300.00);
INSERT INTO Owners (UserID, OID, Address, LocationLost, RewardAmount) VALUES (103, 102, '8030 Anderson Rd, Richmond, BC V6Y 2C5, Canada', 'Vancouver Public Library', 350.00);
INSERT INTO Owners (UserID, OID, Address, LocationLost, RewardAmount) VALUES (105, 103, '11080 198 St, Langley City, BC V3A 7C7, Canada', 'Willowbrook Mall', 175.00);
INSERT INTO Owners (UserID, OID, Address, LocationLost, RewardAmount) VALUES (106, 104, NULL, NULL, 100000.00);


-- CREATE ASSERTION totalAdoption 
-- CHECK (NOT EXISTS ((SELECT AID FROM Adopters) 
-- 					EXCEPT 
-- 					(SELECT AID FROM Pets)))

-- CREATE ASSERTION totalUser 
-- CHECK (NOT EXISTS ((SELECT UserID FROM LostFoundUsers) 
-- 					EXCEPT 
-- 					(SELECT UserID FROM Reports)))

-- CREATE ASSERTION totalDonation
-- CHECK (NOT EXISTS ((SELECT DID FROM Donors)
-- 					EXCEPT 
-- 					(SELECT DID FROM Donates)))