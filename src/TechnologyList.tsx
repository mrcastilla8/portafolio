import { ChartColumn, Cloud, Code, Database, Sigma } from "lucide-react";

// SVG de Simple Icons 16.42.0, con licencia en public/tecnologias.
const logos = new Map([
  ["C++", "cplusplus"],
  ["FastAPI", "fastapi"],
  ["MySQL", "mysql"],
  ["NestJS", "nestjs"],
  ["Next.js", "nextdotjs"],
  ["OpenAPI", "openapiinitiative"],
  ["PostgreSQL", "postgresql"],
  ["PyQt6", "qt"],
  ["Python", "python"],
  ["React", "react"],
  ["Redis", "redis"],
  ["Spring Boot", "springboot"],
  ["TypeScript", "typescript"],
]);

const symbols = new Map([
  ["Azure", Cloud],
  ["Azure Service Bus", Cloud],
  ["DAX", Sigma],
  ["ECharts", ChartColumn],
  ["Power BI", ChartColumn],
  ["Power BI Live", ChartColumn],
  ["SQL Server", Database],
]);

export function TechnologyList({
  names,
  labelledBy,
}: {
  names: readonly string[];
  labelledBy?: string;
}) {
  return (
    <ul
      className="technology-list"
      role="list"
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : "Tecnologías principales"}
    >
      {names.map((name) => {
        const logo = logos.get(name);
        const Symbol = symbols.get(name) ?? Code;
        return (
          <li key={name}>
            {logo ? (
              <span
                className="technology-logo"
                aria-hidden="true"
                style={{ maskImage: `url(/tecnologias/${logo}.svg)` }}
              />
            ) : (
              <Symbol aria-hidden="true" />
            )}
            {name}
          </li>
        );
      })}
    </ul>
  );
}
