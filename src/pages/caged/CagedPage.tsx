import { useMemo } from "react";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/kpis/KpiCard";
import cagedData from "../../data/caged_oliveira.json";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  Cell,
} from "recharts";
import { formatNumber } from "../../utils/format";
import { useThemeStore } from "../../app/store/themeStore";

type CagedItem = {
  ano: number;
  mes: number;
  admissoes: number | null;
  desligamentos: number | null;
  saldo: number | null;
};

export default function CagedPage() {
  const data = (cagedData as CagedItem[]).map((d) => ({
    ...d,
    admissoes: d.admissoes ?? 0,
    desligamentos: d.desligamentos ?? 0,
    saldo: d.saldo ?? 0,
  }));
  const { dark } = useThemeStore();

  const totalAdmissoes = useMemo(
    () => data.reduce((acc, d) => acc + d.admissoes, 0),
    [data]
  );

  const totalDesligamentos = useMemo(
    () => data.reduce((acc, d) => acc + d.desligamentos, 0),
    [data]
  );

  const saldoAcumulado = useMemo(
    () => data.reduce((acc, d) => acc + d.saldo, 0),
    [data]
  );

  const serieMensal = useMemo(
    () =>
      data.map((d) => ({
        periodo: `${d.ano}-${String(d.mes).padStart(2, "0")}`,
        saldo: d.saldo,
        admissoes: d.admissoes,
        desligamentos: d.desligamentos,
      })),
    [data]
  );

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">
        CAGED — Movimentação Mensal de Empregos (Oliveira)
      </h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KpiCard
          title="Total Admissões"
          value={formatNumber(totalAdmissoes)}
          trend={0}
        />
        <KpiCard
          title="Total Desligamentos"
          value={formatNumber(totalDesligamentos)}
          trend={0}
        />
        <KpiCard
          title="Saldo Acumulado"
          value={formatNumber(saldoAcumulado)}
          trend={saldoAcumulado}
        />
      </div>

      {/* Linha de Saldo */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">
          Evolução do Saldo Mensal
        </h2>

        <div className="w-full h-80">
          <ResponsiveContainer>
            <LineChart data={serieMensal}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={dark ? "#334155" : "#e2e8f0"}
              />
              <XAxis
                dataKey="periodo"
                stroke={dark ? "#94a3b8" : "#475569"}
              />
              <YAxis
                stroke={dark ? "#94a3b8" : "#475569"}
                tickFormatter={(v) => formatNumber(Number(v))}
              />
              <Tooltip
                formatter={(value) =>
                  formatNumber(Number(value ?? 0))
                }
                contentStyle={{
                  backgroundColor: dark ? "#0f172a" : "#ffffff",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
                labelStyle={{
                  color: dark ? "#e2e8f0" : "#0f172a",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="saldo"
                stroke={dark ? "#60a5fa" : "#2563EB"}
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Barras Saldo Positivo/Negativo */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">
          Saldo Mensal (Positivo/Negativo)
        </h2>

        <div className="w-full h-80">
          <ResponsiveContainer>
            <BarChart data={serieMensal}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={dark ? "#334155" : "#e2e8f0"}
              />
              <XAxis
                dataKey="periodo"
                stroke={dark ? "#94a3b8" : "#475569"}
              />
              <YAxis
                stroke={dark ? "#94a3b8" : "#475569"}
                tickFormatter={(v) => formatNumber(Number(v))}
              />
              <Tooltip
                formatter={(value) =>
                  formatNumber(Number(value ?? 0))
                }
                contentStyle={{
                  backgroundColor: dark ? "#0f172a" : "#ffffff",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
                labelStyle={{
                  color: dark ? "#e2e8f0" : "#0f172a",
                }}
              />
              <Bar dataKey="saldo">
                {serieMensal.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={
                      entry.saldo >= 0
                        ? dark
                          ? "#34d399"
                          : "#10B981"
                        : dark
                        ? "#f87171"
                        : "#EF4444"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
