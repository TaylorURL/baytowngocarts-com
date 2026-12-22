import { useEffect, useRef, useState } from "react";

/* Tells a screen reader the new total once per change. The first message is the page as it loaded, so it
   stays silent; no message means the total is still being worked out. */
const TotalStatus = ({ message }) => {
  const last = useRef(null);
  const [spoken, setSpoken] = useState("");
  useEffect(() => {
    if (!message || message === last.current) return;
    if (last.current) setSpoken(message);
    last.current = message;
  }, [message]);
  return (
    <p role="status" className="sr-only">
      {spoken}
    </p>
  );
};

export default TotalStatus;
