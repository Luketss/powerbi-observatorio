import { useMemo } from "react";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/kpis/KpiCard";
import raisData from "../../data/rais_oliveira.json";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { formatNumber } from "../../utils/format";

type RaisMensal = {
  ano: number;
  mes: number;
  sexo: string;
  total_vinculos: number;
  massa_salarial: number;
  media_salarial: number;
};

type RaisAnual = {
  ano: number;
  sexo: string;
  total_vinculos: number;
  massa_salarial: number;
  media_salarial: number;
};

type RaisData = {
  mensal: RaisMensal[];
  anual: RaisAnual[];
};

export default function RaisPage() {
  const data = raisData as RaisData;
  const mensal = data.mensal ?? [];
  const anual = data.anual ?? [];

  /* ================= TOTAL VÍNCULOS POR MÊS ================= */

  const serieTotalMensal = useMemo(() => {
    const mapa: Record<string, { periodo: string; total: number }> = {};

    mensal.forEach((item) => {
      const periodo = `${item.ano}-${String(item.mes).padStart(2, "0")}`;

      if (!mapa[periodo]) {
        mapa[periodo] = { periodo, total: 0 };
      }

      mapa[periodo].total += item.total_vinculos;
    });

    return Object.values(mapa).sort((a, b) =>
      a.periodo.localeCompare(b.periodo)
    );
  }, [mensal]);

  /* ================= CONSOLIDADO ANUAL ================= */

  const anualCompleto = useMemo(() => {
    const mapa: Record<
      number,
      {
        ano: number;
        vincMasc: number;
        vincFem: number;
        massaMasc: number;
        massaFem: number;
        mediaMasc: number;
        mediaFem: number;
      }
    > = {};

    anual.forEach((item) => {
      if (!mapa[item.ano]) {
        mapa[item.ano] = {
          ano: item.ano,
          vincMasc: 0,
          vincFem: 0,
          massaMasc: 0,
          massaFem: 0,
          mediaMasc: 0,
          mediaFem: 0,
        };
      }

      if (item.sexo === "Masculino") {
        mapa[item.ano].vincMasc += item.total_vinculos;
        mapa[item.ano].massaMasc += item.massa_salarial;
        mapa[item.ano].mediaMasc = item.media_salarial;
      }

      if (item.sexo === "Feminino") {
        mapa[item.ano].vincFem += item.total_vinculos;
        mapa[item.ano].massaFem += item.massa_salarial;
        mapa[item.ano].mediaFem = item.media_salarial;
      }
    });

    return Object.values(mapa).sort((a, b) => a.ano - b.ano);
  }, [anual]);

  /* ================= GAP SALARIAL ================= */

  const serieGap = anualCompleto.map((item) => {
    const gap =
      item.mediaMasc > 0
        ? ((item.mediaMasc - item.mediaFem) /
            item.mediaMasc) *
          100
        : 0;

    return {
      ano: item.ano,
      gap: Number(gap.toFixed(2)), // ✅ corrigido para 2 casas
    };
  });

  const ultimoGap =
    serieGap.length > 0
      ? serieGap[serieGap.length - 1].gap
      : 0;

  /* ================= CRESCIMENTO ANUAL ================= */

  const serieCrescimento = anualCompleto.map(
    (item, index, arr) => {
      if (index === 0)
        return { ano: item.ano, masc: 0, fem: 0 };

      const prev = arr[index - 1];

      const masc =
        prev.vincMasc > 0
          ? ((item.vincMasc - prev.vincMasc) /
              prev.vincMasc) *
            100
          : 0;

      const fem =
        prev.vincFem > 0
          ? ((item.vincFem - prev.vincFem) /
              prev.vincFem) *
            100
          : 0;

      return {
        ano: item.ano,
        masc: Number(masc.toFixed(2)),
        fem: Number(fem.toFixed(2)),
      };
    }
  );

  /* ================= KPIs ================= */

  const totalVinculos = anualCompleto.reduce(
    (acc, item) => acc + item.vincMasc + item.vincFem,
    0
  );

  const massaTotal = anualCompleto.reduce(
    (acc, item) => acc + item.massaMasc + item.massaFem,
    0
  );

  const mediaTotal =
    totalVinculos > 0 ? massaTotal / totalVinculos : 0;

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold">
        RAIS — Mercado de Trabalho
      </h1>

      {/* ✅ CARDS AGORA FICAM ACIMA DOS GRÁFICOS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KpiCard
          title="Total de Vínculos"
          value={formatNumber(totalVinculos)}
          trend={0}
        />
        <KpiCard
          title="Massa Salarial"
          value={`R$ ${formatNumber(massaTotal)}`}
          trend={0}
        />
        <KpiCard
          title="Média Salarial"
          value={`R$ ${formatNumber(mediaTotal)}`}
          trend={0}
        />
        <KpiCard
          title="Gap Salarial (%)"
          value={`${ultimoGap.toFixed(2)}%`}
          trend={ultimoGap}
        />
      </div>

      {/* Total Mensal */}
      <Card>
        <h2 className="font-semibold mb-4">
          Total de Vínculos Formais por Mês
        </h2>
        <div className="h-96">
          <ResponsiveContainer>
            <LineChart data={serieTotalMensal}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="periodo" />
              <YAxis />
              <Tooltip
                formatter={(v) =>
                  formatNumber(Number(v))
                }
              />
              <Legend />
              <Line
                dataKey="total"
                stroke="#2563EB"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Massa Salarial Área */}
      <Card>
        <h2 className="font-semibold mb-4">
          Massa Salarial por Sexo
        </h2>
        <div className="h-80">
          <ResponsiveContainer>
            <AreaChart data={anualCompleto}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="ano" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="massaMasc"
                stackId="1"
                stroke="#2563EB"
                fill="#2563EB"
              />
              <Area
                type="monotone"
                dataKey="massaFem"
                stackId="1"
                stroke="#EC4899"
                fill="#EC4899"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Gap */}
      <Card>
        <h2 className="font-semibold mb-4">
          Gap Salarial (%)
        </h2>
        <div className="h-80">
          <ResponsiveContainer>
            <LineChart data={serieGap}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="ano" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                dataKey="gap"
                stroke="#F59E0B"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Crescimento */}
      <Card>
        <h2 className="font-semibold mb-4">
          Crescimento Anual (%)
        </h2>
        <div className="h-80">
          <ResponsiveContainer>
            <LineChart data={serieCrescimento}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="ano" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                dataKey="masc"
                stroke="#2563EB"
              />
              <Line
                dataKey="fem"
                stroke="#EC4899"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
