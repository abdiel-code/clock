import "./App.css";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Howl } from "howler";

function App() {
  const [date, setDate] = useState("");
  const [clock, setClock] = useState("");
  const [chronoData, setChronoData] = useState({
    hours: 0,
    minutes: 0,
  });
  const [timeLeft, setTimeLeft] = useState({
    h: "",
    m: "",
    s: "",
  });
  const [message, setMessage] = useState("");
  const chronoInterval = useRef<number | null>(null);
  const [isChrono, setIsChrono] = useState(false);
  const bip = useRef(new Howl({ src: ["/bip.mp3"] }));
  const finishNot = useRef(new Howl({ src: ["/finish.mp3"] }));

  const now = new Date();

  const handleDate = () => {
    const months = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ];
    const year = now.getFullYear();
    const month = months[now.getMonth()];
    const day = now.getDay();

    setDate(`${day} de ${month} del ${year}`);
  };

  useEffect(handleDate, []);

  const handleClock = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    setClock(`${hours}:${minutes}:${seconds}`);
  };

  useEffect(() => {
    let interval = setInterval(handleClock, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;
    if (name === "hours" && Number(value) > 24) {
      value = "24";
    } else if (name === "minutes" && Number(value) > 60) {
      value = "60";
    }

    setChronoData((prev) => ({
      ...prev,
      [name]: Number(value),
    }));

    setMessage("");
  };

  const startChrono = (h: number, m: number) => {
    if (isChrono) return;

    bip.current.play();

    setIsChrono(true);

    const now = new Date();
    const limitH = h * 60 * 60 * 1000;
    const limitM = m * 60 * 1000;
    const limitDate = now.getTime() + limitH + limitM;

    const handleChrono = () => {
      if (!chronoInterval.current) return;
      const chronoNow = new Date();
      const chronoLeft = limitDate - chronoNow.getTime();

      if (chronoLeft <= 1000) {
        finishNot.current.play();
      }

      if (chronoLeft <= 0) {
        clearInterval(chronoInterval.current);
        chronoInterval.current = null;
        handleClear();
        return;
      }

      const secondsLeft = Math.floor((chronoLeft / 1000) % 60);
      const minutesLeft = Math.floor((chronoLeft / (1000 * 60)) % 60);
      const hoursLeft = Math.floor((chronoLeft / (1000 * 60 * 60)) % 24);

      setTimeLeft({
        h: `${hoursLeft}`,
        m: `${minutesLeft}`,
        s: `${secondsLeft}`,
      });
    };

    chronoInterval.current = setInterval(handleChrono, 900);

    return;
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { hours, minutes } = chronoData;
    if (!hours && !minutes) return;
    startChrono(hours, minutes);
  };

  const handleClear = () => {
    setChronoData({
      hours: 0,
      minutes: 0,
    });

    setTimeLeft({
      h: "",
      m: "",
      s: "",
    });

    setIsChrono(false);
  };

  return (
    <main className="w-full min-h-screen bg-black flex flex-col items-center justify-center gap-10">
      <h1 className="text-white font-bold text-2xl">Reloj con cronometro</h1>
      <h2 className="text-white font-bold text-xl">{date}</h2>
      {message && <p className="text-red-500">{message}</p>}
      <div className="flex text-white gap-10">
        <div className="flex flex-col justify-center items-center gap-4">
          <h3 className="text-white font-lg font-bold">Reloj</h3>
          <div className="w-50 h-25 flex flex-col rounded border-2 justify-center items-center">
            {clock}
          </div>
        </div>
        <div className="flex flex-col justify-center items-center gap-4">
          <h3 className="text-white font-lg font-bold">Cronometro</h3>
          <form className="flex gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col">
              <label htmlFor="hours">Hours</label>
              <input
                name="hours"
                type="number"
                className="border-2 w-10 h-10 pl-3"
                max={24}
                maxLength={2}
                value={chronoData.hours}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col items-center">
              <label htmlFor="minutes">Minutes</label>
              <input
                name="minutes"
                type="number"
                className="border-2 w-10 h-10 pl-3"
                maxLength={2}
                max={60}
                value={chronoData.minutes}
                onChange={handleChange}
              />
            </div>
            <button className="text-white border-2 rounded px-4 cursor-pointer hover:scale-105 transition duration-150 ease-in-out">
              Iniciar
            </button>
            {isChrono && (
              <button
                className="text-white border-2 rounded px-4 cursor-pointer hover:scale-105 transition duration-150 ease-in-out"
                onClick={() => {
                  setIsChrono(false);
                  if (!chronoInterval.current) return;
                  clearInterval(chronoInterval.current);
                  finishNot.current.play();
                  handleClear();
                }}
              >
                Detener
              </button>
            )}
          </form>
          <div className="w-30 h-30 flex rounded-full border-2 justify-center items-center">
            {timeLeft.h &&
              `
              ${timeLeft.h.split("").length > 1 ? timeLeft.h : `0${timeLeft.h}`} : 
              ${timeLeft.m.split("").length > 1 ? timeLeft.m : `0${timeLeft.m}`} :
              ${timeLeft.s.split("").length > 1 ? timeLeft.s : `0${timeLeft.s}`}
              `}
            {!timeLeft.h && `00:00:00`}
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
