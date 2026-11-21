import { DIFF_COLORS, DIFF_PAIRS, METHOD_DEFINITIONS, STRINGS } from '../constants/strings'
import { diffCorners } from '../utils/corners'
import { CornerCanvas } from './CornerCanvas'

function definitionFor(key) {
  return METHOD_DEFINITIONS.find((definition) => definition.key === key)
}

export function DiffView({ image, results }) {
  return (
    <div className="diff-view">
      <div className="diff-grid">
        {DIFF_PAIRS.map((pair, index) => {
          const scratch = definitionFor(pair.scratch)
          const opencv = definitionFor(pair.opencv)
          const diff = diffCorners(
            results?.[pair.scratch]?.corners || [],
            results?.[pair.opencv]?.corners || [],
          )
          return (
            <figure className="figure diff-figure" key={pair.key}>
              <figcaption>
                <span>Figure 3{String.fromCharCode(97 + index)}</span>
                {pair.label} — {STRINGS.results.diffHeading}
              </figcaption>
              <CornerCanvas
                src={image.src}
                width={image.width}
                height={image.height}
                layers={[
                  { key: 'shared', corners: diff.shared, color: DIFF_COLORS.shared, opacity: 0.85 },
                  { key: 'scratch', corners: diff.onlyScratch, color: scratch.color },
                  { key: 'opencv', corners: diff.onlyOpenCV, color: opencv.color },
                ]}
              />
              <div className="diff-counts">
                <span>
                  <i className="swatch" style={{ background: DIFF_COLORS.shared }} />
                  {STRINGS.results.shared} <b>{diff.shared.length}</b>
                </span>
                <span>
                  <i className="swatch" style={{ background: scratch.color }} />
                  {STRINGS.results.scratchOnly} <b>{diff.onlyScratch.length}</b>
                </span>
                <span>
                  <i className="swatch" style={{ background: opencv.color }} />
                  {STRINGS.results.opencvOnly} <b>{diff.onlyOpenCV.length}</b>
                </span>
              </div>
            </figure>
          )
        })}
      </div>
      <p className="figure-note">{STRINGS.results.diffNote}</p>
    </div>
  )
}
