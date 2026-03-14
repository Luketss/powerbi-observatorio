import { useMemo } from "react";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/kpis/KpiCard";
import pibDataRaw from "../../data/pib.json";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

type PibItem = {
  ano: number;
  pib: number | null;
};

type PibData = Record<string, PibItem[]>;

export default function PibPage() {
  const pibData: PibData = Array.isArray(pibDataRaw)
    ? { OLIVEIRA: pibDataRaw as PibItem[] }
    : (pibDataRaw as unknown as PibData);

  const todasCidades = Object.keys(pibData);
  const cidadeBase = "OLIVEIRA";

  // ✅ Limitar a 4 cidades (Top 4 por crescimento percentual no último ano)
  const cidades = useMemo(() => {
    const ranking = todasCidades
      .map((cidade) => {
        const serie = pibData[cidade] ?? [];

        if (serie.length < 2) {
          return { cidade, crescimento: 0 };
        }

        const ult = serie[serie.length - 1];
        const ant = serie[serie.length - 2];

        if (!ult?.pib || !ant?.pib || ant.pib === 0) {
          return { cidade, crescimento: 0 };
        }

        const crescimento =
          ((ult.pib - ant.pib) / ant.pib) * 100;

        return {
          cidade,
          crescimento,
        };
      })
      .sort((a, b) => b.crescimento - a.crescimento)
      .slice(0, 4)
      .map((item) => item.cidade);

    // Garantir que Oliveira esteja incluída
    if (!ranking.includes(cidadeBase)) {
      ranking[ranking.length - 1] = cidadeBase;
    }

    return ranking;
  }, [pibData]);

  const dadosOliveira = pibData[cidadeBase] ?? [];

  const ultimoAno =
    dadosOliveira.length > 0
      ? dadosOliveira[dadosOliveira.length - 1]
      : null;

  const anoAnterior =
    dadosOliveira.length > 1
      ? dadosOliveira[dadosOliveira.length - 2]
      : null;

  const crescimentoOliveira = useMemo(() => {
    if (
      !ultimoAno ||
      !anoAnterior ||
      !ultimoAno.pib ||
      !anoAnterior.pib
    )
      return 0;

    return Number(
      (
        ((ultimoAno.pib - anoAnterior.pib) /
          anoAnterior.pib) *
        100
      ).toFixed(2),
    );
  }, [ultimoAno, anoAnterior]);

  /* ================= PIB ABSOLUTO ================= */

  const serieAbsoluta = useMemo(() => {
    const mapa: Record<number, any> = {};

    cidades.forEach((cidade) => {
      pibData[cidade].forEach((item) => {
        if (!item.pib) return;

        if (!mapa[item.ano]) {
          mapa[item.ano] = { ano: item.ano };
        }

        mapa[item.ano][cidade] = item.pib;
      });
    });

    return Object.values(mapa).sort(
      (a: any, b: any) => a.ano - b.ano,
    );
  }, [pibData]);

  /* ================= ÍNDICE BASE 100 ================= */

  const serieIndice = useMemo(() => {
    const mapa: Record<number, any> = {};

    cidades.forEach((cidade) => {
      const serie = pibData[cidade].filter(
        (d) => d.pib,
      );

      if (serie.length === 0) return;

      const base = serie[0].pib as number;

      serie.forEach((item) => {
        if (!mapa[item.ano]) {
          mapa[item.ano] = { ano: item.ano };
        }

        mapa[item.ano][cidade] =
          base > 0
            ? Number(
                ((item.pib as number) / base * 100).toFixed(2),
              )
            : 0;
      });
    });

    return Object.values(mapa).sort(
      (a: any, b: any) => a.ano - b.ano,
    );
  }, [pibData]);

  const cores = [
    "#2563EB",
    "#EC4899",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#EF4444",
    "#14B8A6",
    "#6366F1",
  ];

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold">
        Produto Interno Bruto (PIB)
      </h1>

      {/* CARD OLIVEIRA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ultimoAno && ultimoAno.pib && (
          <KpiCard
            title={`PIB Oliveira ${ultimoAno.ano}`}
            value={`R$ ${ultimoAno.pib.toLocaleString(
              "pt-BR",
            )}`}
            trend={crescimentoOliveira}
          />
        )}
      </div>

      {/* GRÁFICO PIB ABSOLUTO */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">
          PIB Absoluto (R$)
        </h2>

        <div className="w-full h-96">
          <ResponsiveContainer>
            <LineChart data={serieAbsoluta}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="ano" />
              <YAxis
                tickFormatter={(v) =>
                  `R$ ${Number(v).toLocaleString("pt-BR")}`
                }
              />
              <Tooltip
                formatter={(v) =>
                  `R$ ${Number(v).toLocaleString("pt-BR")}`
                }
              />
              <Legend />

              {cidades.map((cidade, index) => (
                <Line
                  key={cidade}
                  type="monotone"
                  dataKey={cidade}
                  stroke={
                    cidade === cidadeBase
                      ? "#2563EB"
                      : cores[index % cores.length]
                  }
                  strokeWidth={
                    cidade === cidadeBase ? 4 : 2
                  }
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* GRÁFICO ÍNDICE BASE 100 */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">
          Índice Base 100 (Ano Inicial = 100)
        </h2>

        <div className="w-full h-96">
          <ResponsiveContainer>
            <LineChart data={serieIndice}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="ano" />
              <YAxis />
              <Tooltip formatter={(v) => `${v}`} />
              <Legend />

              {cidades.map((cidade, index) => (
                <Line
                  key={cidade}
                  type="monotone"
                  dataKey={cidade}
                  stroke={
                    cidade === cidadeBase
                      ? "#2563EB"
                      : cores[index % cores.length]
                  }
                  strokeWidth={
                    cidade === cidadeBase ? 4 : 2
                  }
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
