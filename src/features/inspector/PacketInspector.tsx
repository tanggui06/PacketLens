import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Field, Layer, Packet } from '../../domain/types';
import { bytesToHexRows, fieldByteRange, isByteHighlighted } from '../../lib/hex';
import { useTabList } from '../../lib/useTabList';
import styles from './PacketInspector.module.css';

interface PacketInspectorProps {
  packet: Packet;
  canPrevious: boolean;
  canNext: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  modal?: boolean;
  initialFieldId?: string;
}

interface FlatField {
  field: Field;
  depth: number;
}

function flattenFields(fields: Field[], depth = 0): FlatField[] {
  return fields.flatMap((field) => [
    { field, depth },
    ...(field.children ? flattenFields(field.children, depth + 1) : []),
  ]);
}

export function PacketInspector({
  packet,
  canPrevious,
  canNext,
  onClose,
  onPrevious,
  onNext,
  modal = false,
  initialFieldId,
}: PacketInspectorProps) {
  const { t } = useTranslation();
  const defaultLayer =
    [...packet.layers].reverse().find((layer) => layer.fields.length > 0) ?? packet.layers.at(-1);
  const initialFieldLayer = initialFieldId
    ? packet.layers.find((layer) =>
        flattenFields(layer.fields).some(({ field }) => field.id === initialFieldId),
      )
    : undefined;
  const [selectedLayerId, setSelectedLayerId] = useState(
    initialFieldLayer?.id ?? defaultLayer?.id ?? packet.layers[0]?.id ?? '',
  );
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(
    initialFieldLayer && initialFieldId ? initialFieldId : null,
  );

  const selectedLayer =
    packet.layers.find((layer) => layer.id === selectedLayerId) ?? packet.layers[0];
  const allFields = selectedLayer ? flattenFields(selectedLayer.fields) : [];
  const selectedField = allFields.find(({ field }) => field.id === selectedFieldId)?.field ?? null;
  const highlightRange =
    selectedLayer && selectedField ? fieldByteRange(selectedLayer, selectedField) : null;
  const rows = bytesToHexRows(packet.bytes);

  const selectLayer = (layer: Layer) => {
    setSelectedLayerId(layer.id);
    setSelectedFieldId(null);
  };

  const layerTabs = useTabList({
    items: packet.layers.map((layer) => layer.id),
    selected: selectedLayerId,
    onChange: (layerId) => {
      const layer = packet.layers.find((item) => item.id === layerId);
      if (layer) selectLayer(layer);
    },
    idBase: 'inspector-layers',
    panelId: 'inspector-layers-panel',
  });

  return (
    <section
      className={styles.inspector}
      aria-labelledby="inspector-title"
      role={modal ? 'dialog' : undefined}
      aria-modal={modal ? true : undefined}
      data-testid="inspector"
    >
      <header className={styles.header}>
        <h2 id="inspector-title" className={styles.title}>
          {t('inspector.title')}
        </h2>
        <div className={styles.actions}>
          <button type="button" onClick={onPrevious} disabled={!canPrevious}>
            {t('inspector.previous')}
          </button>
          <button type="button" onClick={onNext} disabled={!canNext}>
            {t('inspector.next')}
          </button>
          <button type="button" onClick={onClose}>
            {t('inspector.close')}
          </button>
        </div>
      </header>

      <div className={styles.packetMeta}>
        <strong>{packet.protocolLabel}</strong>
        <span>
          {packet.bytes.length} B · {packet.id}
        </span>
      </div>

      <div className={styles.layerTabs} role="tablist" aria-label={t('inspector.layers')}>
        {packet.layers.map((layer) => (
          <button
            key={layer.id}
            type="button"
            {...layerTabs.getTabProps(layer.id)}
            className={layer.id === selectedLayer?.id ? styles.activeTab : styles.tab}
            onClick={() => selectLayer(layer)}
          >
            {layer.protocol}
            <span className={styles.range}>
              {layer.startByte}–{layer.endByte}
            </span>
          </button>
        ))}
      </div>

      <div {...layerTabs.panelProps} className={styles.columns}>
        <div>
          <h3 className={styles.subtitle}>{t('inspector.fields')}</h3>
          <ul className={styles.fieldList}>
            {allFields.map(({ field, depth }) => (
              <li key={field.id}>
                <button
                  type="button"
                  className={field.id === selectedFieldId ? styles.activeField : styles.fieldButton}
                  style={{ paddingLeft: `${8 + depth * 14}px` }}
                  onClick={() => setSelectedFieldId(field.id)}
                >
                  <span>{t(field.nameKey)}</span>
                  <span className={styles.fieldValue}>{field.display}</span>
                  {field.example ? <em>{t('common.example')}</em> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={styles.subtitle}>{t('inspector.hex')}</h3>
          <div className={styles.hex} tabIndex={0} role="region" aria-label={t('inspector.hex')}>
            {rows.map((row) => (
              <div key={row.offset} className={styles.hexRow}>
                <span className={styles.offset}>{row.offset}</span>
                <span className={styles.hexBytes}>
                  {row.bytes.map((byte, index) => {
                    const byteOffset = Number.parseInt(row.offset, 16) + index;
                    const highlighted = isByteHighlighted(byteOffset, highlightRange);
                    return (
                      <span
                        key={`${row.offset}-${index}`}
                        className={highlighted ? styles.highlight : undefined}
                      >
                        {byte}
                      </span>
                    );
                  })}
                </span>
                <span className={styles.ascii}>{row.ascii}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedField ? (
        <div className={styles.detail} data-testid="field-detail">
          <h3 className={styles.subtitle}>{t(selectedField.nameKey)}</h3>
          <p>{t(selectedField.descriptionKey)}</p>
          <dl>
            <div>
              <dt>bitOffset</dt>
              <dd>{selectedField.bitOffset}</dd>
            </div>
            <div>
              <dt>bitLength</dt>
              <dd>{selectedField.bitLength}</dd>
            </div>
            <div>
              <dt>raw</dt>
              <dd>{String(selectedField.raw)}</dd>
            </div>
            <div>
              <dt>specRef</dt>
              <dd>{selectedField.specRef}</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </section>
  );
}
