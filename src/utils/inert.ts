import * as React from "react";

const REACT_MAJOR = Number.parseInt(React.version, 10);

export function inertProps(inert: boolean): { inert?: boolean } {
  if (!inert) return {};
  return { inert: (REACT_MAJOR >= 19 ? true : "") as boolean };
}
