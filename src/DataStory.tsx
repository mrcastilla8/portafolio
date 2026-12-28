function Ledger({ rows }: { rows: string[][] }) {
  return (
    <div className="ledger">
      {rows.map(([id, item, value]) => (
        <div key={id}>
          <b>{id}</b>
          <span>{item}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

function Orders({ step }: { step: number }) {
  if (step === 0)
    return (
      <>
        <div className="flow-label">SSIS · Entrada de archivos</div>
        <Ledger
          rows={[
            ["01", "orders.csv", "2 pedidos"],
            ["02", "order_items.csv", "3 líneas"],
          ]}
        />
        <div className="flow-arrow">
          ↓ <span>Paquete de ingesta</span>
        </div>
        <div className="flow-split">
          <div>
            stg<b>5 filas</b>
          </div>
          <div>
            audit.Batch<b>2 fuentes</b>
          </div>
        </div>
        <div className="flow-foot">
          Detalle de dos de las nueve fuentes de Olist
        </div>
      </>
    );
  if (step === 1)
    return (
      <>
        <div className="flow-label">SQL Server · FactPedidos</div>
        <Ledger
          rows={[
            ["A", "Entregado", "1 pedido"],
            ["B", "Cancelado", "1 pedido"],
          ]}
        />
        <div className="flow-label">FactDetallePedido</div>
        <Ledger
          rows={[
            ["A · 1", "Artículo 1", "R$ 80"],
            ["A · 2", "Artículo 2", "R$ 40"],
            ["B · 1", "Artículo 1", "R$ 75"],
          ]}
        />
        <div className="flow-foot">
          Una cabecera por pedido · Una fila por artículo
        </div>
      </>
    );
  if (step === 2)
    return (
      <>
        <div className="flow-label">SSAS · Solo entregados</div>
        <div className="price-strip">
          <b>A · R$ 80</b>
          <b>A · R$ 40</b>
          <s>B · R$ 75</s>
        </div>
        <div className="flow-equation">
          <div>R$ 80 + R$ 40</div>
          <div>1 pedido distinto</div>
        </div>
        <div className="flow-total">
          R$ 120,00<span>Ticket medio sin flete</span>
        </div>
      </>
    );
  return (
    <>
      <div className="flow-label">Mismo periodo y región</div>
      <div className="flow-origin">Data Mart · SQL Server</div>
      <div className="flow-split branched">
        <div>
          SSAS · DAX<b>Power BI</b>
          <span>P01 · Resumen</span>
          <strong>R$ 120</strong>
        </div>
        <div>
          Consulta SQL<b>SSRS</b>
          <span>R01 · Gerencia</span>
          <strong>R$ 120</strong>
        </div>
      </div>
      <div className="flow-foot">Diferencia entre consultas · R$ 0,00</div>
    </>
  );
}

// Cada posición corresponde a la misma cesta en ambas filas.
const baskets = [
  [1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 0, 1, 1, 0, 0, 0, 0],
];

function Baskets({ step }: { step: number }) {
  if (step < 2)
    return (
      <>
        <div className="flow-label">10 cestas · Cliente y día</div>
        <div className="basket-grid">
          <div>
            {baskets[0].map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          {baskets.map((items, row) => (
            <div key={row}>
              <b>{row ? "Pantalón" : "Camiseta"}</b>
              {items.map((present, i) => (
                <i
                  key={i}
                  data-filled={!!present}
                  data-match={step === 1 && baskets.every((list) => list[i])}
                />
              ))}
            </div>
          ))}
        </div>
        {step === 0 ? (
          <div className="flow-foot">
            Cada columna representa una cesta. Una casilla llena indica
            presencia.
          </div>
        ) : (
          <div className="flow-total">
            3 / 10 = 30 %<span>Soporte de la combinación</span>
          </div>
        )}
      </>
    );
  return (
    <>
      <div className="flow-label">
        {step === 2 ? "Frecuencia de pantalón" : "Dirección de la regla"}
      </div>
      <div className="rule-bars">
        <div>
          Con camiseta {step === 3 && "→ pantalón"}
          <strong>3 / 4</strong>
          <div>
            <b style={{ width: "75%" }}>75 %</b>
          </div>
        </div>
        <div>
          {step === 2 ? "Todas las cestas" : "Con pantalón → camiseta"}
          <strong>{step === 2 ? "5 / 10" : "3 / 5"}</strong>
          <div>
            <b style={{ width: step === 2 ? "50%" : "60%" }}>
              {step === 2 ? "50 %" : "60 %"}
            </b>
          </div>
        </div>
      </div>
      <div className="flow-total">
        {step === 2 ? "0,75 ÷ 0,50" : "30 %"}
        <span>
          {step === 2
            ? "Lift de la regla · 1,5"
            : "Mismo soporte en ambas direcciones"}
        </span>
      </div>
    </>
  );
}

export function DataStory({ slug, step }: { slug: string; step: number }) {
  return (
    <div className="story-art data-story" data-step={step} aria-hidden="true">
      <div className="flow-frame" key={step}>
        {slug === "bi-olist" ? <Orders step={step} /> : <Baskets step={step} />}
      </div>
      <div className="art-ticks">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} data-lit={i <= step} />
        ))}
      </div>
    </div>
  );
}

const columns = ["Ventas (R$)", "Entregados con artículos", "Pedidos totales"];
const totals = [
  ["Histórico", "13.221.498,11", "96.478", "99.441"],
  ["2017", "5.962.902,01", "43.428", "45.101"],
  ["São Paulo", "5.067.633,16", "40.501", "41.746"],
  ["2017 · São Paulo", "2.136.258,96", "17.071", "17.760"],
];
const analyses = [
  [
    "Segmentación de clientes",
    "RFM → K-Means",
    "El módulo combina los días desde la última compra, la frecuencia y el valor acumulado. Asigna el perfil a uno de dos centros ya entrenados. PAM sirve como método de comparación.",
  ],
  [
    "Asociación de categorías",
    "Apriori y FP-Growth → reglas",
    "El servicio busca reglas cuyo antecedente contiene las categorías seleccionadas. Ordena las coincidencias por la métrica elegida y devuelve los resultados con su procedencia. La captura muestra esta consulta.",
  ],
  [
    "Pronóstico de actividad",
    "Serie diaria → SARIMA",
    "El servicio recupera el estado del modelo y proyecta siete días del periodo histórico de 2020. La unidad es el número de registros diarios, por lo que la curva no representa ingresos.",
  ],
  [
    "Similitud de prendas",
    "SBERT → similitud coseno",
    "El motor compara el vector de la descripción elegida con vectores precalculados del catálogo. Devuelve las cinco prendas más cercanas sin construir una matriz de todas las parejas.",
  ],
];

export function DataEvidence({ slug }: { slug: string }) {
  if (slug === "hm-fashion")
    return (
      <section className="data-evidence">
        <small>Plataforma de minería</small>
        <h2>Cuatro consultas, cuatro métodos</h2>
        <div className="methods">
          {analyses.map(([name, model, description]) => (
            <div key={name}>
              <h3>{name}</h3>
              <code>{model}</code>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>
    );
  if (slug !== "bi-olist") return null;
  return (
    <>
      <section className="data-evidence">
        <small>ETL · De staging al Data Mart</small>
        <h2>Qué se valida antes de publicar</h2>
        <div className="methods">
          <div>
            <h3>Conciliar los nueve lotes</h3>
            <p>
              El proceso de transformación recibe un identificador por fuente.
              Comprueba que cada lote esté confirmado, corresponda al contrato y
              tenga en staging tantas filas como registra la auditoría. Si hay
              diferencias, detiene la publicación.
            </p>
          </div>
          <div>
            <h3>Evitar importes duplicados</h3>
            <p>
              Antes de unir los datos a la cabecera, el procedimiento suma los
              pagos y promedia las reseñas válidas por pedido. Así, una venta de
              dos artículos con dos pagos no se convierte en cuatro líneas. Las
              claves, referencias e importes se validan dentro de la
              transacción.
            </p>
          </div>
        </div>
      </section>
      <section className="data-evidence">
        <small>Validación con datos históricos</small>
        <h2>Cómo comprobé el ticket medio</h2>
        <div className="methods">
          <div>
            <h3>Medidas del modelo tabular</h3>
            <p>
              La medida de ventas suma el precio de cada línea entregada.
              KEEPFILTERS conserva los filtros activos. El recuento de pedidos
              aplica la misma condición y cuenta identificadores únicos.
            </p>
            <pre>
              <code>{`ventas_productos_entregados =
CALCULATE (
  SUM ( 'FactDetallePedido'[price] ),
  KEEPFILTERS (
    'FactDetallePedido'[order_status]
      = "delivered"
  )
)

pedidos_entregados_con_items =
CALCULATE (
  DISTINCTCOUNT (
    'FactDetallePedido'[order_id]
  ),
  KEEPFILTERS (
    'FactDetallePedido'[order_status]
      = "delivered"
  )
)

ticket_promedio_productos_entregados =
DIVIDE (
  CONVERT (
    [ventas_productos_entregados], DOUBLE
  ),
  [pedidos_entregados_con_items]
)`}</code>
            </pre>
          </div>
          <div>
            <h3>Contraste con SQL en R01</h3>
            <p>
              Comparé los mismos filtros en SQL y DAX antes de redondear. En el
              histórico, R$ 13.221.498,11 entre 96.478 pedidos da un ticket de
              R$ 137,04.
            </p>
            <table>
              <caption>Resultados conciliados por filtro</caption>
              <thead>
                <tr>
                  <th>Filtro</th>
                  {columns.map((name) => (
                    <th key={name}>{name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {totals.map(([label, ...values]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {values.map((value, i) => (
                      <td key={columns[i]} data-label={columns[i]}>
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <details>
              <summary>Ver el cálculo equivalente en SQL</summary>
              <pre>
                <code>{`CONVERT(float, SUM(d.price))
  / NULLIF(
      COUNT_BIG(DISTINCT d.order_id),
      0
    ) AS ticket`}</code>
              </pre>
              <p>
                R01 limita la consulta a pedidos entregados y usa la fecha de
                compra y el estado del cliente. NULLIF evita dividir por cero.
              </p>
            </details>
            <p>
              Con el filtro de 2015 no había ventas. SQL devolvió NULL para el
              importe y el modelo tabular devolvió BLANK.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
