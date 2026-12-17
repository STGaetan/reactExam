import { Link } from "react-router-dom";
import "./CardConf.css";

function CardConf({ conference }) {
  const { id, title, date, description, img } = conference;

  const DateFr = new Date(date).toLocaleDateString("fr-FR", {
    dateStyle: "long",
  });

  return (
    <Link to={`/conference/${id}`} className="conference-card">
      <img src={img} alt={title} />
      <h2>{title}</h2>
      <p>{DateFr}</p>
      <p>{description}</p>
    </Link>
  );
}

export default CardConf;
