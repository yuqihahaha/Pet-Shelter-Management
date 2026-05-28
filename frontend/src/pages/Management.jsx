import { useState, useEffect } from "react";
import "../styles/Management.css";

const Management = () => {
  const [pet, setPet] = useState({});
  const [pets, setPets] = useState({});
  const [selectedPet, setSelectedPet] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [editedPet, setEditedPet] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPet((prevPet) => ({
      ...prevPet,
      [name]: value,
    }));
  };

  // HANDLE INSERT
  const handleInsert = async (e) => {
    e.preventDefault();
    // Check for assertions specified: give alerts right away
    if (pet.PID <= 0) {
      alert("Pet ID cannot be negative!");
      return;
    }
    if (pet.Age && pet.Age < 0) {
      alert("Age cannot be negative!");
      return;
    }
    if (
      pet.AdoptionDate &&
      pet.IntakeDate &&
      pet.AdoptionDate < pet.IntakeDate
    ) {
      alert(
        "Adoption date cannot be earlier than the pet's shelter intake date!"
      );
      return;
    }
    if (pet.AdoptionFee && pet.AdoptionFee < 0) {
      alert("Adoption fee cannot be negative!");
      return;
    }
    if (
      pet.OverallHealth &&
      (pet.OverallHealth <= 0 || pet.OverallHealth >= 6)
    ) {
      alert(
        "Overall must be a number between 1 - 5 (inclusive), with 5 being the most healthy"
      );
      return;
    }
    try {
      const response = await fetch("http://localhost:65530/api/insert-pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pet),
      });
      const data = await response.json();

      if (data.success) {
        alert("Pet added successfully");
        fetchPets();
      } else {
        alert(`Failed to add pet: ${data.message}`);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to add pet");
    }
  };

  // UPDATE PETTABLE
  const fetchPets = async () => {
    try {
      const response = await fetch("http://localhost:65530/api/pettable", {
        method: "GET",
      });
      const responseData = await response.json();

      const formattedPets = responseData.data.map((petArray) => ({
        PID: petArray[0],
        Name: petArray[1],
        Age: petArray[2],
        Breed: petArray[3],
        OverallHealth: petArray[4],
        AdoptionFee: petArray[5],
        ShelterAddress: petArray[6],
        IntakeDate: petArray[7],
        AID: petArray[8],
        AdoptionDate: petArray[9],
      }));

      setPets(formattedPets);
    } catch (error) {
      console.error("Error fetching pets:", error);
    }
  };

  const handleRowSelect = (pet) => {
    setSelectedPet({ ...pet });
  };

  const handleUpdateClick = (e) => {
    e.preventDefault();
    if (!selectedPet || Object.keys(selectedPet).length === 0) {
      alert("Please select a pet to update.");
      return;
    }
    setEditedPet({ ...selectedPet });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setEditedPet((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const updatedFields = {};
    Object.keys(editedPet).forEach((key) => {
      if (editedPet[key] !== selectedPet[key]) {
        updatedFields[key] = editedPet[key];
      }
    });

    if (updatedFields.Age <= 0) {
      alert("Age cannot be negative!");
      return;
    }

    if (updatedFields.AdoptionDate < updatedFields.IntakeDate) {
      alert(
        "Adoption date cannot be earlier than the pet's shelter intake date!"
      );
      return;
    }

    if (updatedFields.AdoptionFee < 0) {
      alert("Adoption fee cannot be negative!");
      return;
    }

    if (updatedFields.OverallHealth <= 0 || updatedFields.OverallHealth >= 6) {
      alert(
        "Overall must be a number between 1 - 5 (inclusive), with 5 being the most healthy"
      );
      return;
    }

    if (Object.keys(updatedFields).length === 0) {
      alert("No changes made.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:65530/api/update-pettable",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            PID: selectedPet.PID,
            updatedFields: updatedFields,
          }),
        }
      );

      const responseData = await response.json();

      if (responseData.success) {
        alert("Pet updated successfully!");
        await fetchPets();

        const updatedPet = { ...selectedPet, ...updatedFields };
        setSelectedPet(updatedPet);
        setEditedPet(updatedPet);

        setShowModal(false);
      } else {
        alert(`Failed to update pet: ${responseData.message}`);
      }
    } catch (error) {
      console.error(error);
      alert("Error updating pet.");
    }
  };

  async function handleDeleteClick(e) {
    e.preventDefault();
    if (!selectedPet || Object.keys(selectedPet).length === 0) {
      alert("Please select a pet to delete.");
      return;
    }

    if (!confirm(`Delete ${selectedPet.Name} (ID: ${selectedPet.PID})?`)) {
      return;
    }

    try {
      const response = await fetch("http://localhost:65530/api/deletePet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ PID: selectedPet.PID }),
      });

      const data = await response.json();

      if (data.success) {
        alert(data.message || "Pet deleted successfully");
        setSelectedPet({});
        fetchPets();
      } else {
        alert(data.message || "Failed to delete pet");
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  }

  useEffect(() => {
    fetchPets();
  }, []);

  return (
    <div className="management">
      {/* INSERTION */}
      <div className="insert">
        <h2>Add a pet 🐱</h2>
        <form onSubmit={handleInsert}>
          <div className="input-container">
            {[
              {
                name: "PID",
                type: "number",
                placeholder: "Pet ID",
                required: true,
              },
              { name: "Name", type: "text", placeholder: "Name" },
              { name: "Age", type: "number", placeholder: "Age (Years)" },
              { name: "Breed", type: "text", placeholder: "Breed" },
              {
                name: "OverallHealth",
                type: "number",
                placeholder: "Overall Health",
              },
              {
                name: "AdoptionFee",
                type: "number",
                placeholder: "Adoption Fee",
              },
              {
                name: "ShelterAddress",
                type: "text",
                placeholder: "Shelter Address",
                required: true,
              },
              { name: "IntakeDate", type: "date", placeholder: "Intake Date" },
              {
                name: "AID",
                type: "number",
                placeholder: "Adopter ID (Empty if unadopted)",
              },
              {
                name: "AdoptionDate",
                type: "date",
                placeholder: "Adoption Date (Empty if unadopted)",
              },
            ].map(({ name, type, placeholder, required }) => (
              <div key={name} className="pet-attribute">
                <h4>{placeholder}</h4>
                <input
                  type={type}
                  name={name}
                  placeholder={placeholder}
                  value={pet[name] || ""}
                  onChange={handleChange}
                  required={required}
                />
              </div>
            ))}
          </div>
          <button type="submit">Add Pet</button>
        </form>
      </div>

      {/* UPDATE */}
      <div className="update">
        <h2>Update/delete a pet in the database 🐶🐱</h2>
        <div className="pet-table">
          <table className="styled-pet-table">
            <thead>
              <tr>
                <th></th>
                <th>Pet ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Breed</th>
                <th>Overall Health</th>
                <th>Adoption Fee</th>
                <th>Shelter Address</th>
                <th>Intake Date</th>
                <th>Adopter ID</th>
                <th>Adoption Date</th>
              </tr>
            </thead>

            <tbody>
              {pets.length > 0 ? (
                pets.map((pet, rowIndex) => {
                  return (
                    <tr key={rowIndex}>
                      <td>
                        <input
                          type="radio"
                          name="selectedPet"
                          onChange={() => handleRowSelect(pet)}
                          checked={selectedPet?.PID === pet.PID}
                        />
                      </td>
                      {Object.values(pet).map((field, colIndex) => (
                        <td key={colIndex}>{field}</td>
                      ))}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="10" style={{ textAlign: "center" }}>
                    No pets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="update-button-container">
          <button type="button" onClick={handleUpdateClick}>
            Update Pet
          </button>
          <button type="button" onClick={handleDeleteClick}>
            Delete Pet
          </button>
        </div>

        {/* Modal for updating pet */}
        {showModal && (
          <div className="modal">
            <div className="modal-content">
              <h3>Edit Pet Details</h3>
              <form onSubmit={handleSave}>
                {Object.keys(selectedPet).map((key) => (
                  <div key={key} className="modal-field">
                    <label>
                      {key}:
                      <input
                        type={
                          key === "IntakeDate" || key === "AdoptionDate"
                            ? "date"
                            : key === "Age" ||
                              key === "OverallHealth" ||
                              key === "AdoptionFee"
                            ? "number"
                            : "text"
                        }
                        name={key}
                        value={editedPet[key] ?? selectedPet[key]}
                        onChange={handleInputChange}
                        disabled={key === "PID"}
                      />
                    </label>
                  </div>
                ))}
                <button type="submit">Save</button>
                <button type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Management;
