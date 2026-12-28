import React from "react";
import { elements, species } from "../../../../packages/game-content/src/index";
import { typeNames } from "../ui-text";

export const TypeTags = ({ id }: { id: number }) => (
  <div className="tags">{species(id)?.types.map((t) => <span key={t} style={{ "--tone": elements[t] || "#b9ae98" } as React.CSSProperties}>{typeNames[t] || t}</span>)}</div>
);
