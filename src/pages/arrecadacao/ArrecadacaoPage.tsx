import { useMemo } from "react";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/kpis/KpiCard";
import arrecadacaoData from "../../data/arrecadacao_multicidades.json";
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
} from "recharts";
import { formatCurrency } from "../../utils/format";

type ArrecadacaoItem = {
  ano: number;
  mes: number;
  total: number;
  icms: number;
  ipva: number;
  ipi: number;
};

export default function ArrecadacaoPage() {

  const cidade = "OLIVEIRA";
  const data = (arrecadacaoData as any)[cidade] as ArrecadacaoItem[];

  const totalGeral = useMemo(
    () => data.reduce((acc, d) => acc + d.total, 0),
    [data]
  );

  const ultimoAno = useMemo(() => {
    const anos = [...new Set(data.map((d) => d.ano))].sort();
    return anos[anos.length - 1];
  }, [data]);

  const totalUltimoAno = useMemo(
    () =>
      data
        .filter((d) => d.ano === ultimoAno)
        .reduce((acc, d) => acc + d.total, 0),
    [data, ultimoAno]
  );

  const crescimentoAnual = useMemo(() => {
    const anos = [...new Set(data.map((d) => d.ano))].sort();
    if (anos.length < 2) return 0;

    const atual = data
      .filter((d) => d.ano === anos[anos.length - 1])
      .reduce((acc, d) => acc + d.total, 0);

    const anterior = data
      .filter((d) => d.ano === anos[anos.length - 2])
      .reduce((acc, d) => acc + d.total, 0);

    if (!anterior) return 0;

    const percentual = ((atual - anterior) / anterior) * 100;

    // ✅ Normalização: limitar extremos e arredondar
    const limitado = Math.max(Math.min(percentual, 999), -999);

    return Number(limitado.toFixed(2));
  }, [data]);

  const mediaMensal = useMemo(() => {
    if (!data.length) return 0;
    return totalGeral / data.length;
  }, [data, totalGeral]);

  const serieMensal = useMemo(
    () =>
      data.map((d) => ({
        periodo: `${d.ano}-${String(d.mes).padStart(2, "0")}`,
        total: d.total,
      })),
    [data]
  );

  const porAno = useMemo(() => {
    const mapa: Record<number, number> = {};
    data.forEach((d) => {
      if (!mapa[d.ano]) mapa[d.ano] = 0;
      mapa[d.ano] += d.total;
    });

    return Object.entries(mapa)
      .map(([ano, total]) => ({
        ano: Number(ano),
        total,
      }))
      .sort((a, b) => a.ano - b.ano);
  }, [data]);

  const porTributo = useMemo(
    () =>
      data.map((d) => ({
        periodo: `${d.ano}-${String(d.mes).padStart(2, "0")}`,
        icms: d.icms,
        ipva: d.ipva,
        ipi: d.ipi,
      })),
    [data]
  );

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">
        Arrecadação Municipal — Oliveira
      </h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KpiCard
          title="Arrecadação Total (Histórico)"
          value={formatCurrency(totalGeral)}
          trend={0}
        />
        <KpiCard
          title={`Arrecadação ${ultimoAno}`}
          value={formatCurrency(totalUltimoAno)}
          trend={crescimentoAnual}
        />
        <KpiCard
          title="Crescimento Anual (%)"
          value={`${crescimentoAnual}%`}
          trend={crescimentoAnual}
        />
        <KpiCard
          title="Média Mensal"
          value={formatCurrency(mediaMensal)}
          trend={0}
        />
      </div>

      {/* Linha Mensal */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">
          Evolução Mensal da Arrecadação Total
        </h2>

        <div className="w-full h-80">
          <ResponsiveContainer>
            <LineChart data={serieMensal}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="periodo" />
              <YAxis
                tickFormatter={(v) =>
                  formatCurrency(Number(v)).replace("R$", "")
                }
              />
              <Tooltip
                formatter={(value) =>
                  formatCurrency(Number(value ?? 0))
                }
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#2563EB"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Tributos Separados */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">
          Evolução por Tributo (ICMS / IPVA / IPI)
        </h2>

        <div className="w-full h-80">
          <ResponsiveContainer>
            <LineChart data={porTributo}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="periodo" />
              <YAxis
                tickFormatter={(v) =>
                  formatCurrency(Number(v)).replace("R$", "")
                }
              />
              <Tooltip
                formatter={(value) =>
                  formatCurrency(Number(value ?? 0))
                }
              />
              <Legend />
              <Line type="monotone" dataKey="icms" stroke="#2563EB" />
              <Line type="monotone" dataKey="ipva" stroke="#10B981" />
              <Line type="monotone" dataKey="ipi" stroke="#F59E0B" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Barras por Ano */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">
          Arrecadação por Ano
        </h2>

        <div className="w-full h-80">
          <ResponsiveContainer>
            <BarChart data={porAno}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="ano" />
              <YAxis
                tickFormatter={(v) =>
                  formatCurrency(Number(v)).replace("R$", "")
                }
              />
              <Tooltip
                formatter={(value) =>
                  formatCurrency(Number(value ?? 0))
                }
              />
              <Bar dataKey="total" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
