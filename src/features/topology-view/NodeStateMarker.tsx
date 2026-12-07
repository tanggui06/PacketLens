import styles from './NodeStateMarker.module.css';

interface NodeStateMarkerProps {
  state: 'source' | 'destination';
  angle: number;
}

function PacketCube() {
  return (
    <g className={styles.cube}>
      <path d="M0 -5 L4.5 -2.5 L0 0 L-4.5 -2.5 Z" className={styles.cubeTop} />
      <path d="M-4.5 -2.5 L0 0 L0 5 L-4.5 2.5 Z" className={styles.cubeLeft} />
      <path d="M0 0 L4.5 -2.5 L4.5 2.5 L0 5 Z" className={styles.cubeRight} />
    </g>
  );
}

export function NodeStateMarker({ state, angle }: NodeStateMarkerProps) {
  const source = state === 'source';

  return (
    <g className={styles.marker} aria-hidden="true">
      <ellipse
        cx="0"
        cy="-22"
        rx="35"
        ry="36"
        className={source ? styles.sourceHalo : styles.destinationHalo}
      />
      <g transform={`rotate(${angle})`}>
        <line
          x1={source ? 22 : -42}
          y1="0"
          x2={source ? 42 : -22}
          y2="0"
          className={styles.arrow}
        />
        <path
          d={source ? 'M42 -3 L47 0 L42 3 Z' : 'M-22 -3 L-17 0 L-22 3 Z'}
          className={styles.arrowHead}
        />
        <g transform={source ? 'translate(50 0)' : 'translate(-50 0)'}>
          <PacketCube />
        </g>
      </g>
    </g>
  );
}
