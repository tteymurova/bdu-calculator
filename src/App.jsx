import React, { useState } from "react";
import "./App.css";

function App() {
  const [collCount, setCollCount] = useState(2);
  const [collGrades, setCollGrades] = useState(["", ""]);

  const [seminarGrades, setSeminarGrades] = useState([""]);
  const [workGrade, setWorkGrade] = useState("");

  const [hours, setHours] = useState(60);
  const [absences, setAbsences] = useState("");

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Kollokvium sayını dəyişmək
  function changeCollCount(count) {
    setCollCount(count);
    setCollGrades(Array(count).fill(""));
    setResult(null);
  }

  // Kollokvium qiymətini dəyişmək
  function changeCollGrade(index, value) {
    const updated = [...collGrades];
    updated[index] = value;
    setCollGrades(updated);
    setResult(null);
  }

  // Seminar qiymətini dəyişmək
  function changeSeminarGrade(index, value) {
    const updated = [...seminarGrades];
    updated[index] = value;
    setSeminarGrades(updated);
    setResult(null);
  }

  // Yeni seminar qiyməti əlavə etmək
  function addSeminar() {
    setSeminarGrades([...seminarGrades, ""]);
    setResult(null);
  }

  // Seminar qiymətini silmək
  function removeSeminar(index) {
    if (seminarGrades.length === 1) return;

    setSeminarGrades(seminarGrades.filter((_, i) => i !== index));

    setResult(null);
  }

  // Davamiyyət balı
  function attendanceScore(hour, absent) {
    const rules = {
      30: { full: 1, nine: 2, eight: 3, limit: 4 },
      45: { full: 2, nine: 4, eight: 5, limit: 6 },
      60: { full: 1, nine: 3, eight: 7, limit: 8 },
      75: { full: 3, nine: 7, eight: 9, limit: 10 },
      90: { full: 4, nine: 8, eight: 11, limit: 12 },
      105: { full: 5, nine: 10, eight: 13, limit: 14 },
    };

    const rule = rules[hour];

    if (absent >= rule.limit) return null;
    if (absent <= rule.full) return 10;
    if (absent <= rule.nine) return 9;
    return 8;
  }

  // Ümumi hesablanma
  function calculate() {
    setError("");
    setResult(null);

    if (
      collGrades.some((grade) => grade === "") ||
      seminarGrades.some((grade) => grade === "") ||
      workGrade === "" ||
      absences === ""
    ) {
      setError("Zəhmət olmasa bütün xanaları doldurun!");
      return;
    }

    const allGrades = [...collGrades, ...seminarGrades, workGrade];

    if (
      allGrades.some(
        (grade) =>
          !Number.isFinite(Number(grade)) ||
          Number(grade) < 0 ||
          Number(grade) > 10,
      )
    ) {
      setError("Qiymətlər 0 ilə 10 arasında olmalıdır!");
      return;
    }

    const absent = Number(absences);

    if (!Number.isInteger(absent) || absent < 0) {
      setError("Qayıb sayı 0 və ya müsbət tam ədəd olmalıdır!");
      return;
    }

    const collAverage =
      collGrades.reduce((sum, grade) => sum + Number(grade), 0) /
      collGrades.length;

    const seminarAverage =
      seminarGrades.reduce((sum, grade) => sum + Number(grade), 0) /
      seminarGrades.length;

    const collSeminarScore = (collAverage * 0.6 + seminarAverage * 0.4) * 3;

    const work = Number(workGrade);

    const attendance = attendanceScore(hours, absent);

    if (attendance === null) {
      setError("İmtahana buraxılmırsınız! Qayıb limitini keçmisiniz.");
      return;
    }

    const total = collSeminarScore + work + attendance;

    setResult(total.toFixed(2));
  }

  return (
    <div className="app">
      <header className="header">
        <div className="cap">🎓</div>
        <h1>BDU Semestr Hesablayıcı</h1>
        <p>Semestr balınızı asanlıqla hesablayın</p>
      </header>

      <main>
        {/* Kollokvium və seminar */}
        <section className="card">
          <h2> Kollokvium və Seminar</h2>
          <p>Hər qiymət 10 bal üzərindən qiymətləndirilir.</p>

          <h3>Kollokvium sayı</h3>

          <div className="options">
            {[1, 2, 3].map((count) => (
              <button
                key={count}
                className={collCount === count ? "active" : ""}
                onClick={() => changeCollCount(count)}
              >
                {count}
              </button>
            ))}
          </div>

          <div className="inputs">
            {collGrades.map((grade, index) => (
              <div key={index}>
                <label>{index + 1}-ci kollokvium</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="1"
                  placeholder="10 baldan..."
                  value={grade}
                  onChange={(e) => changeCollGrade(index, e.target.value)}
                />
              </div>
            ))}
          </div>

          <h3>Gündəlik (seminar) qiymətləri</h3>

          {seminarGrades.map((grade, index) => (
            <div className="grade-row" key={index}>
              <label>{index + 1}-ci qiymət</label>

              <input
                type="number"
                min="0"
                max="10"
                step="1"
                placeholder="10 baldan..."
                value={grade}
                onChange={(e) => changeSeminarGrade(index, e.target.value)}
              />

              {seminarGrades.length > 1 && (
                <button className="remove" onClick={() => removeSeminar(index)}>
                  ×
                </button>
              )}
            </div>
          ))}

          <button className="add-btn" onClick={addSeminar}>
            + Daha çox qiymət əlavə et
          </button>
        </section>

        {/* Sərbəst iş */}
        <section className="card">
          <h2> Sərbəst iş balı</h2>
          <p>Maksimum 10 bal</p>

          <input
            type="number"
            min="0"
            max="10"
            step="1"
            placeholder="0 - 10"
            value={workGrade}
            onChange={(e) => {
              setWorkGrade(e.target.value);
              setResult(null);
            }}
          />
        </section>

        {/* Fənnin saatı */}
        <section className="card">
          <h2> Fənnin saatı</h2>

          <div className="options">
            {[30, 45, 60, 75, 90, 105].map((hour) => (
              <button
                key={hour}
                className={hours === hour ? "active" : ""}
                onClick={() => {
                  setHours(hour);
                  setResult(null);
                }}
              >
                {hour}
              </button>
            ))}
          </div>
        </section>

        {/* Qayıb */}
        <section className="card">
          <h2> Qayıb sayı</h2>

          <input
            type="number"
            min="0"
            step="1"
            placeholder="Qayıb sayını daxil edin"
            value={absences}
            onChange={(e) => {
              setAbsences(e.target.value);
              setResult(null);
            }}
          />
        </section>

        <button className="calculate" onClick={calculate}>
          Hesabla
        </button>

        {error && <p className="error">{error}</p>}

        {result !== null && (
          <section className="result">
            <div>🏆</div>
            <h2>Semestr balınız:</h2>
            <strong>{result} / 50</strong>
          </section>
        )}
      </main>
      <footer className="footer">
        By <span>XTeam</span>
      </footer>
    </div>
  );
}

export default App;
