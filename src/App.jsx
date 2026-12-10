import React, { useEffect, useState } from "react";
import "./App.css";

const maxGrade = 10;
const maxAbsences = Number.MAX_SAFE_INTEGER;
const gradeError = "Qiymətlər 0 ilə 10 arasında tam ədəd olmalıdır!";
const absenceError = "Qayıb sayı 0 və ya müsbət tam ədəd olmalıdır!";

function isAllowedInteger(value, max) {
  const number = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(number) && number <= max;
}

function App() {
  const [collCount, setCollCount] = useState(2);
  const [collGrades, setCollGrades] = useState(["", ""]);

  const [seminarGrades, setSeminarGrades] = useState([""]);
  const [workGrade, setWorkGrade] = useState("");

  const [hours, setHours] = useState(60);
  const [absences, setAbsences] = useState("");

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [missingFieldsToast, setMissingFieldsToast] = useState(0);

  useEffect(() => {
    if (missingFieldsToast === 0) return;

    const timeout = window.setTimeout(() => setMissingFieldsToast(0), 4000);
    return () => window.clearTimeout(timeout);
  }, [missingFieldsToast]);

  function updateNumericInput(event, previous, update, max = maxGrade) {
    const input = event.currentTarget;
    const value = input.value;
    setResult(null);

    if (input.validity.badInput || (value !== "" && !isAllowedInteger(value, max))) {
      input.value = previous;
      setError(max === maxGrade ? gradeError : absenceError);
      return;
    }

    update(value);
    setError("");
  }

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
  }

  // Seminar qiymətini dəyişmək
  function changeSeminarGrade(index, value) {
    const updated = [...seminarGrades];
    updated[index] = value;
    setSeminarGrades(updated);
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
      setMissingFieldsToast((current) => current + 1);
      return;
    }

    setMissingFieldsToast(0);
    const allGrades = [...collGrades, ...seminarGrades, workGrade];

    if (allGrades.some((grade) => !isAllowedInteger(grade, maxGrade))) {
      setError(gradeError);
      return;
    }

    if (!isAllowedInteger(absences, maxAbsences)) {
      setError(absenceError);
      return;
    }

    const absent = Number(absences);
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
      <a className="skip-link" href="#calculator">Hesablayıcıya keç</a>
      <header className="header">
        <div className="cap" aria-hidden="true">🎓</div>
        <h1>BDU Semestr Hesablayıcı</h1>
        <p>Semestr balınızı asanlıqla hesablayın</p>
      </header>

      <main id="calculator" tabIndex={-1}>
        {/* Kollokvium və seminar */}
        <section className="card">
          <h2> Kollokvium və Seminar</h2>
          <p>Hər qiymət 10 bal üzərindən qiymətləndirilir.</p>

          <h3 id="coll-count">Kollokvium sayı</h3>

          <div className="options" role="group" aria-labelledby="coll-count">
            {[1, 2, 3].map((count) => (
              <button
                key={count}
                className={collCount === count ? "active" : ""}
                aria-pressed={collCount === count}
                onClick={() => changeCollCount(count)}
              >
                {count}
              </button>
            ))}
          </div>

          <div className="inputs">
            {collGrades.map((grade, index) => (
              <div key={index}>
                <label htmlFor={`coll-grade-${index}`}>{index + 1}-ci kollokvium</label>
                <input
                  id={`coll-grade-${index}`}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max={maxGrade}
                  step="1"
                  placeholder="10 baldan..."
                  value={grade}
                  onChange={(event) =>
                    updateNumericInput(event, grade, (value) => changeCollGrade(index, value))
                  }
                />
              </div>
            ))}
          </div>

          <h3>Gündəlik (seminar) qiymətləri</h3>

          {seminarGrades.map((grade, index) => (
            <div className="grade-row" key={index}>
              <label htmlFor={`seminar-grade-${index}`}>{index + 1}-ci qiymət</label>

              <input
                id={`seminar-grade-${index}`}
                type="number"
                inputMode="numeric"
                min="0"
                max={maxGrade}
                step="1"
                placeholder="10 baldan..."
                value={grade}
                onChange={(event) =>
                  updateNumericInput(event, grade, (value) => changeSeminarGrade(index, value))
                }
              />

              {seminarGrades.length > 1 && (
                <button
                  className="remove"
                  aria-label={`${index + 1}-ci seminar qiymətini sil`}
                  onClick={() => removeSeminar(index)}
                >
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
          <h2 id="work-grade-label"> Sərbəst iş balı</h2>
          <p id="work-grade-hint">Maksimum 10 bal</p>

          <input
            aria-labelledby="work-grade-label"
            aria-describedby="work-grade-hint"
            type="number"
            inputMode="numeric"
            min="0"
            max={maxGrade}
            step="1"
            placeholder="0 - 10"
            value={workGrade}
            onChange={(event) => updateNumericInput(event, workGrade, setWorkGrade)}
          />
        </section>

        {/* Fənnin saatı */}
        <section className="card">
          <h2 id="subject-hours"> Fənnin saatı</h2>

          <div className="options" role="group" aria-labelledby="subject-hours">
            {[30, 45, 60, 75, 90, 105].map((hour) => (
              <button
                key={hour}
                className={hours === hour ? "active" : ""}
                aria-pressed={hours === hour}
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
          <h2 id="absences-label"> Qayıb sayı</h2>

          <input
            aria-labelledby="absences-label"
            type="number"
            inputMode="numeric"
            min="0"
            max={maxAbsences}
            step="1"
            placeholder="Qayıb sayını daxil edin"
            value={absences}
            onChange={(event) =>
              updateNumericInput(event, absences, setAbsences, maxAbsences)
            }
          />
        </section>

        <button className="calculate" onClick={calculate}>
          Hesabla
        </button>

        {error && <p className="error" role="alert">{error}</p>}

        <div role="status">
          {result !== null && (
            <section className="result">
              <div aria-hidden="true">🏆</div>
              <h2>Semestr balınız:</h2>
              <strong>{result} / 50</strong>
            </section>
          )}
        </div>

        <section className="card faq" aria-labelledby="faq-title">
          <h2 id="faq-title">Tez-tez verilən suallar</h2>

          <details>
            <summary>Davamiyyət balı necə hesablanır?</summary>
            <p>
              Davamiyyət balı fənnin ümumi saatına və qayıb sayına görə müəyyən
              olunur. Kalkulyator 30, 45, 60, 75, 90 və 105 saatlıq fənlər üçün
              ayrı qayıb hədləri tətbiq edir.
            </p>
            <p>
              Məsələn, <strong>60 saatlıq fəndə</strong> 0–1 qayıb 10 bal, 2–3 qayıb
              9 bal, 4–7 qayıb isə 8 bal verir. 8 və daha çox qayıb olduqda
              kalkulyator imtahana buraxılmama xəbərdarlığı göstərir.
            </p>
          </details>

          <details>
            <summary>BDU-da semestr balı necə hesablanır?</summary>
            <p>
              Bu kalkulyator Bakı Dövlət Universiteti (BDU) üzrə semestr balını
              aşağıdakı düsturla hesablayır.
            </p>
            <p>
              <strong>
                (Seminar ortalaması × 0,4 + kollokvium ortalaması × 0,6) × 3
                + davamiyyət balı + sərbəst iş balı (0–10)
              </strong>
            </p>
            <p>
              Kollokvium və seminar birlikdə maksimum 30 bal, davamiyyət və
              sərbəst iş isə hər biri maksimum 10 bal verir. Yekun semestr
              balı maksimum <strong>50 baldır.</strong>
            </p>
          </details>

          <details>
            <summary>Bal hesablaması dəqiqdirmi?</summary>
            <p>
              Nəticə daxil etdiyiniz qiymətlər və hesablayıcıda tətbiq olunan
              davamiyyət qaydaları əsasında hesablanır. Bal vergüldən sonra iki
              rəqəm dəqiqliyi ilə göstərilir. Rəsmi balınızı universitetin
              sistemindən yoxlaya bilərsiniz.
            </p>
          </details>

          <details>
            <summary>Mobil cihazlarda işləyirmi?</summary>
            <p>
              Bəli. Hesablayıcı telefon və planşet ekranlarına uyğunlaşır.
              Qiymətləri daxil edib nəticəni mobil brauzerdə görə bilərsiniz.
            </p>
          </details>
        </section>
      </main>
      <footer className="footer">
        By <span>XTeam</span>
      </footer>
      {missingFieldsToast > 0 && (
        <p key={missingFieldsToast} className="toast" role="alert">
          Zəhmət olmasa bütün xanaları doldurun!
        </p>
      )}
    </div>
  );
}

export default App;
