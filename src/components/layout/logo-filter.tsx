/** SVG filter that turns the colour logo white over the opening photo (same filter as the approved design). */
export function LogoFilter() {
  return <svg aria-hidden="true" focusable="false" height="0" style={{ position: "absolute", pointerEvents: "none" }} width="0"><defs><filter colorInterpolationFilters="sRGB" id="castelao-logo-white"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -0.2126 -0.7152 -0.0722 0 1" /><feComponentTransfer><feFuncA slope="4" intercept="0" type="linear" /></feComponentTransfer><feComposite in2="SourceAlpha" operator="in" /></filter></defs></svg>;
}
