import PropTypes from "prop-types";
import { Link } from "@/i18n/navigation";
import { MUSHROOM_ROWS, mushroomRects } from "@/lib/pixel-mushroom.mjs";

const RECTS = mushroomRects();

// Acceso discreto a /history. Presentacional: recibe el nombre ya traducido.
const MushroomLink = ({ label }) => (
  <Link href="/history" className="mushroom" aria-label={label} title={label}>
    <svg
      className="mushroom-art"
      viewBox={`0 0 ${MUSHROOM_ROWS[0].length} ${MUSHROOM_ROWS.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {RECTS.map(({ x, y, kind }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className={`mu-${kind}`} />
      ))}
    </svg>
  </Link>
);

MushroomLink.propTypes = { label: PropTypes.string.isRequired };

export default MushroomLink;
