import { KwChartMath } from './chart-math';

describe('KwChartMath', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('niceScale', () => {
    it('usa a escala mínima para zero, negativos, NaN e Infinity', () => {
      for (const max of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
        expect(KwChartMath.niceScale(max)).toEqual({ top: 4, step: 1 });
      }
    });

    it('usa a escala mínima para um denormal, sem devolver NaN', () => {
      const scale = KwChartMath.niceScale(Number.MIN_VALUE);

      expect(scale).toEqual({ top: 4, step: 1 });
    });

    it('usa a escala mínima quando o topo estoura para Infinity', () => {
      expect(KwChartMath.niceScale(Number.MAX_VALUE)).toEqual({ top: 4, step: 1 });
    });

    it('arredonda para passos "redondos"', () => {
      expect(KwChartMath.niceScale(100)).toEqual({ top: 100, step: 25 });
      expect(KwChartMath.niceScale(101)).toEqual({ top: 150, step: 50 });
      expect(KwChartMath.niceScale(0.3)).toEqual({ top: 0.3, step: 0.1 });
    });

    it('devolve uma cópia da escala mínima', () => {
      const scale = KwChartMath.niceScale(0);
      scale.top = 99;

      expect(KwChartMath.niceScale(0)).toEqual({ top: 4, step: 1 });
    });
  });

  describe('ticks', () => {
    it('gera as linhas do zero ao topo, com posição em %', () => {
      const ticks = KwChartMath.ticks({ top: 100, step: 25 }, (value) => `v${value}`);

      expect(ticks.map((tick) => tick.value)).toEqual([0, 25, 50, 75, 100]);
      expect(ticks.map((tick) => tick.position)).toEqual([0, 25, 50, 75, 100]);
      expect(ticks[4].text).toBe('v100');
    });

    it('termina e não devolve NaN com escala inválida', () => {
      const invalid = [
        { top: 100, step: 0 },
        { top: 100, step: -1 },
        { top: 100, step: Number.NaN },
        { top: Number.NaN, step: 1 },
        { top: Number.POSITIVE_INFINITY, step: 1 },
        { top: 0, step: 1 },
      ];

      for (const scale of invalid) {
        const ticks = KwChartMath.ticks(scale, String);

        expect(ticks.map((tick) => tick.value)).toEqual([0, 1, 2, 3, 4]);
        expect(ticks.every((tick) => Number.isFinite(tick.position))).toBe(true);
      }
    });

    it('recalcula a escala quando ela teria linhas demais', () => {
      const ticks = KwChartMath.ticks({ top: 1e9, step: 1 }, String);

      expect(ticks.length).toBeLessThanOrEqual(6);
      expect(ticks.at(-1)?.value).toBe(1e9);
    });
  });

  describe('amount, total e hasSoft', () => {
    it('amount aceita só números finitos e positivos', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      expect(KwChartMath.amount(5)).toBe(5);
      expect(KwChartMath.amount(0)).toBe(0);
      expect(KwChartMath.amount(-3)).toBe(0);
      expect(KwChartMath.amount(Number.NaN)).toBe(0);
      expect(KwChartMath.amount(Number.POSITIVE_INFINITY)).toBe(0);
      expect(KwChartMath.amount(null)).toBe(0);
      expect(KwChartMath.amount(undefined)).toBe(0);
    });

    it('amount avisa no console, em dev, quando o valor é negativo', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      KwChartMath.amount(10);
      expect(warn).not.toHaveBeenCalled();

      KwChartMath.amount(-3);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('-3');
    });

    it('total soma as partes desenháveis', () => {
      expect(KwChartMath.total({ solid: 10, soft: 5 })).toBe(15);
      expect(KwChartMath.total({ solid: 10 })).toBe(10);
      expect(KwChartMath.total({ solid: Number.NaN, soft: 2 })).toBe(2);
      expect(KwChartMath.total(undefined)).toBe(0);
    });

    it('hasSoft só é verdadeiro com parte suave maior que zero', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      expect(KwChartMath.hasSoft({ solid: 1, soft: 2 })).toBe(true);
      expect(KwChartMath.hasSoft({ solid: 1, soft: 0 })).toBe(false);
      expect(KwChartMath.hasSoft({ solid: 1, soft: Number.NaN })).toBe(false);
      expect(KwChartMath.hasSoft({ solid: 1, soft: -1 })).toBe(false);
      expect(KwChartMath.hasSoft({ solid: 1 })).toBe(false);
      expect(KwChartMath.hasSoft(undefined)).toBe(false);
    });
  });

  describe('cores', () => {
    it('usa --kw-chart-N com a cor de intenção como fallback', () => {
      expect(KwChartMath.color(0)).toBe('var(--kw-chart-1, var(--kw-color-primary))');
      expect(KwChartMath.color(4)).toBe('var(--kw-chart-5, var(--kw-color-danger))');
      expect(KwChartMath.color(5)).toBe('var(--kw-chart-6, var(--kw-color-info))');
    });

    it('da 7ª série em diante, repete a paleta se --kw-chart-N não existir', () => {
      expect(KwChartMath.color(6)).toBe(
        'var(--kw-chart-7, var(--kw-chart-1, var(--kw-color-primary)))',
      );
      expect(KwChartMath.color(13)).toBe(
        'var(--kw-chart-14, var(--kw-chart-2, var(--kw-color-secondary)))',
      );
    });

    it('cor da série: nome de KwColor vira token, outro valor é usado como está', () => {
      expect(KwChartMath.color(0, 'danger')).toBe('var(--kw-color-danger)');
      expect(KwChartMath.color(2, '#123456')).toBe('#123456');
      expect(KwChartMath.color(1, 'rebeccapurple')).toBe('rebeccapurple');
      expect(KwChartMath.color(1, '  ')).toBe('var(--kw-chart-2, var(--kw-color-secondary))');
      expect(KwChartMath.color(1, null)).toBe('var(--kw-chart-2, var(--kw-color-secondary))');
    });

    it('seriesColors aplica a precedência série → paleta → intenção', () => {
      const colors = KwChartMath.seriesColors([
        { key: 'receita', label: 'Receita' },
        { key: 'prejuizo', label: 'Prejuízo', color: 'danger' },
      ]);

      expect(colors).toEqual([
        'var(--kw-chart-1, var(--kw-color-primary))',
        'var(--kw-color-danger)',
      ]);
    });

    it('seriesColors avisa em dev quando há mais de 6 séries sem cor própria', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const six = Array.from({ length: 6 }, (_, index) => ({
        key: `s${index}`,
        label: `S${index}`,
      }));

      KwChartMath.seriesColors(six);
      KwChartMath.seriesColors([...six, { key: 'extra', label: 'Extra', color: 'info' }]);
      expect(warn).not.toHaveBeenCalled();

      KwChartMath.seriesColors([...six, { key: 'extra', label: 'Extra' }]);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('extra');
    });
  });
});
