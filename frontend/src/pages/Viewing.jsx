import { useState, useEffect } from "react";

import "../styles/Viewing.css";

const Viewing = () => {
  const [joinedRes, setJoinedRes] = useState([]);
  const [joinConditions, setJoinConditions] = useState({});
  const [selectRes, setSelectRes] = useState([]);
  const [selectConditions, setSelectConditions] = useState([]);
  const [records, setRecords] = useState([]);
  const [columns, setColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState({
    RID: true,
    RecordDate: true,
    Vaccine: true,
    DiseaseName: true,
    PID: true,
  });

  const selectAttributeOptions = [
    { value: "AID", label: "Adopter ID" },
    { value: "Address", label: "Address" },
    { value: "Phone", label: "Phone Number" },
    { value: "Email", label: "Email" },
    { value: "Name", label: "Name" },
    { value: "Age", label: "Age" },
    { value: "TypeOfHome", label: "Housing Type" },
    { value: "Occupation", label: "Job title" },
    { value: "Preference", label: "Preferences" },
  ];
  const ageOperators = [
    { value: ">", label: ">" },
    { value: "<", label: "<" },
    { value: ">=", label: ">=" },
    { value: "<=", label: "<=" },
    { value: "=", label: "=" },
  ];
  const housingOptions = [
    { value: "Apartment", label: "Apartment" },
    { value: "House", label: "House" },
    { value: "Townhouse", label: "Townhouse" },
    { value: "Condo", label: "Condo" },
  ];

  /**
   * The functionality of adding more input fields by button clicks was written
   * with reference to
   * https://www.youtube.com/watch?v=-TJNe7DFLHY,
   * "Dynamically Add Two Input Field When Button Click in React Js"
   * - Coding Comics
   *
   * No code was directly copied.
   */
  const addCondition = () => {
    setSelectConditions([
      ...selectConditions,
      { attribute: "", operator: "=", value: "", connective: "AND" },
    ]);
  };
  const updateCondition = (index, key, newValue) => {
    const updatedConditions = [...selectConditions];
    updatedConditions[index][key] = newValue;

    setSelectConditions(updatedConditions);
    console.log(selectConditions);
  };

  const selectAdopters = async (e) => {
    e.preventDefault();
    try {
      const params = new URLSearchParams();
      let allFieldsFilled = true;
      selectConditions.forEach((condition, index) => {
        if (!condition.attribute || !condition.operator || !condition.value) {
          allFieldsFilled = false;
        }

        params.append(`attribute${index}`, condition.attribute);
        // only allow equality operator for now, but written in a general format for better
        // adaptations in the future.
        params.append(`operator${index}`, condition.operator);
        params.append(`value${index}`, condition.value);
        params.append(`connective${index}`, condition.connective);
      });

      if (!allFieldsFilled) {
        alert("Please fill out all required fields before proceeding!");
        return;
      }

      const response = await fetch(
        `http://localhost:65530/api/select-adopters?${params.toString()}`,
        // `http://localhost:65530/api/select-adopters`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      const responseData = await response.json();
      setSelectRes(responseData.data || []);
    } catch (error) {}
  };

  const fetchRecords = async () => {
    try {
      const columnsToFetch = Object.keys(selectedColumns).filter(
        (col) => selectedColumns[col]
      );
      console.log("Columns to Fetch:", columnsToFetch);

      if (columnsToFetch.length === 0) {
        alter("No columns selected for fetching data.");
        return;
      }

      const params = new URLSearchParams(selectedColumns);

      const response = await fetch(
        `http://localhost:65530/api/recordtable?${params}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      const responseData = await response.json();

      const formattedData = responseData.data.map((row) => {
        const obj = {};
        columnsToFetch.forEach((col, i) => {
          obj[col] = row[i];
        });
        return obj;
      });

      setRecords(formattedData);
      setColumns(columnsToFetch);
    } catch (error) {
      console.error("Error fetching records:", error);
    }
  };

  const handleColumnChange = (col) => {
    setSelectedColumns((prev) => ({
      ...prev,
      [col]: !prev[col],
    }));
  };

  // JOIN
  const joinPetAdopters = async (e) => {
    e.preventDefault();
    if (
      (joinConditions["Age"] && !joinConditions["AgeOperator"]) ||
      (!joinConditions["Age"] && joinConditions["AgeOperator"])
    ) {
      alert(
        "The age operator and the age must be both unspecified or both specified."
      );
      return;
    }
    if (joinConditions["Age"] && joinConditions["Age"] < 0) {
      alert("Please enter a valid age.");
      return;
    }
    try {
      const params = new URLSearchParams(joinConditions);
      const response = await fetch(
        `http://localhost:65530/api/join-pet-adopters?${params}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );
      const responseData = await response.json();
      console.log("Fetched pets information: ", responseData.data);
      setJoinedRes(responseData.data || []);
    } catch (error) {
      console.error("Error fetching join result: ", error);
    }
  };

  const handleJoinChange = (e) => {
    const { name, value } = e.target;
    setJoinConditions((prevJoinConditions) => ({
      ...prevJoinConditions,
      [name]: value,
    }));
    console.log(joinConditions);
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  return (
    <div className="viewing">
      {/* Selection */}
      <div className="select">
        {/**
         * The functionality of adding more input fields by button clicks was written
         * with reference to
         * https://www.youtube.com/watch?v=-TJNe7DFLHY,
         * "Dynamically Add Two Input Field When Button Click in React Js"
         * - Coding Comics
         *
         * No code was directly copied.
         */}
        <h2>Select: view adopters that satisfy:</h2>
        {selectConditions.map((condition, index) => (
          // For every condition added, more is displayed.
          <div key={index} className="select-condition">
            <select
              value={condition.attribute}
              onChange={(e) =>
                updateCondition(index, "attribute", e.target.value)
              }
            >
              <option value="">Select a value</option>
              {selectAttributeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p>=</p>
            <input
              type={
                condition.attribute === "Age" || condition.attribute === "AID"
                  ? "number"
                  : "text"
              }
              value={condition.value}
              onChange={(e) => updateCondition(index, "value", e.target.value)}
              placeholder="Enter a value"
            />
            {index < selectConditions.length - 1 && (
              <select
                value={condition.connective}
                onChange={(e) =>
                  updateCondition(index, "connective", e.target.value)
                }
              >
                <option value="AND">AND</option>
                <option value="OR">OR</option>
              </select>
            )}
          </div>
        ))}
        <div className="select-button-container">
          <button onClick={addCondition}>Add Condition</button>
          <button onClick={selectAdopters}>Show results</button>
        </div>
        <div className="select-result">
          <table>
            <thead>
              <tr>
                <th>AID</th>
                <th>Address</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Name</th>
                <th>Age</th>
                <th>TypeOfHome</th>
                <th>Occupation</th>
                <th>Preference</th>
              </tr>
            </thead>
            <tbody>
              {selectRes.length > 0 ? (
                selectRes.map((info, rowIndex) => (
                  <tr key={rowIndex}>
                    {Object.values(info).map((field, colIndex) => (
                      <td key={colIndex}>{field}</td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" style={{ textAlign: "center" }}>
                    No adopters found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Projection */}
      <div className="projection">
        <h2>Projection: View Medical Records</h2>

        {/* Column Selection Checkboxes */}
        <div className="column-selection">
          {columns.map((col) => (
            <label key={col}>
              <input
                type="checkbox"
                checked={selectedColumns[col] || false}
                onChange={() => handleColumnChange(col)}
              />
              {col}
            </label>
          ))}
        </div>

        {/* Medical Records Table */}
        <table className="medical-records-table">
          <thead>
            {
              <tr>
                {columns.map(
                  (col) => selectedColumns[col] && <th key={col}>{col}</th>
                )}
              </tr>
            }
          </thead>
          <tbody>
            {records.map((record, index) => (
              <tr key={index}>
                {columns.map(
                  (col) =>
                    selectedColumns[col] && (
                      <td key={`${index}-${col}`}>{record[col] ?? "N/A"}</td>
                    )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Join */}
      <div className="join">
        <h2>
          Join: View name, breed, and species of pets adopted by adopters who
          meet all of the specified conditions below:
        </h2>
        <form onSubmit={joinPetAdopters}>
          <div className="join-input-container">
            <h4>Age</h4>
            <div className="join-inputs">
              <select
                name="AgeOperator"
                onChange={handleJoinChange}
                value={joinConditions["AgeOperator"] || ""}
              >
                <option value="">Operator</option>
                {ageOperators.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                name="Age"
                onChange={handleJoinChange}
                value={joinConditions["Age"] || ""}
              />
            </div>
          </div>
          <div className="join-input-container">
            <h4>Housing</h4>
            <div className="join-inputs">
              <select
                name="TypeOfHome"
                onChange={handleJoinChange}
                value={joinConditions["TypeOfHome"] || ""}
              >
                <option value="">Select an option</option>
                {housingOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="join-input-container">
            <h4>Occupation</h4>
            <div className="join-inputs">
              <input
                type="text"
                placeholder="Job title"
                name="Occupation"
                onChange={handleJoinChange}
                value={joinConditions["Occupation"] || ""}
              />
            </div>
          </div>
          <button type="submit">Show results</button>
        </form>
        <div className="join-table">
          <table>
            <thead>
              <tr>
                <th>Pet Name</th>
                <th>Breed</th>
                <th>Species</th>
                <th>Adopter ID</th>
              </tr>
            </thead>
            <tbody>
              {joinedRes.length > 0 ? (
                joinedRes.map((info, rowIndex) => (
                  <tr key={rowIndex}>
                    {Object.values(info).map((field, colIndex) => (
                      <td key={colIndex}>{field}</td>
                    ))}
                  </tr>
                ))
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
      </div>
    </div>
  );
};

export default Viewing;
