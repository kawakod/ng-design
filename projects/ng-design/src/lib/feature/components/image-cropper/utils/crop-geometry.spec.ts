import { KwCropGeometry } from './crop-geometry';

describe('KwCropGeometry', () => {
  const landscape = { width: 400, height: 200 };
  const photo = { width: 800, height: 600 };

  it('converte a proporção em largura ÷ altura', () => {
    expect(KwCropGeometry.parseRatio('16:9')).toBeCloseTo(16 / 9);
    expect(KwCropGeometry.parseRatio('3:4')).toBeCloseTo(0.75);
  });

  describe('largest', () => {
    it('no modo livre é a imagem inteira', () => {
      expect(KwCropGeometry.largest(landscape, null)).toEqual({
        x: 0,
        y: 0,
        width: 400,
        height: 200,
      });
    });

    it('com 1:1 é o maior quadrado central', () => {
      expect(KwCropGeometry.largest(landscape, 1)).toEqual({
        x: 100,
        y: 0,
        width: 200,
        height: 200,
      });
    });

    it('com 3:4 numa imagem deitada usa a altura toda', () => {
      const rect = KwCropGeometry.largest(photo, 3 / 4);
      expect(rect.height).toBe(600);
      expect(rect.width).toBe(450);
      expect(rect.x).toBe(175);
    });
  });

  describe('minimum', () => {
    it('vale para o lado menor e segue a proporção', () => {
      expect(KwCropGeometry.minimum(photo, 16 / 9, 90)).toEqual({ width: 160, height: 90 });
      expect(KwCropGeometry.minimum(photo, 9 / 16, 90).width).toBe(90);
    });

    it('encolhe quando a imagem não comporta o mínimo', () => {
      expect(KwCropGeometry.minimum({ width: 20, height: 10 }, null, 32)).toEqual({
        width: 20,
        height: 10,
      });
      expect(KwCropGeometry.minimum({ width: 20, height: 10 }, 1, 32)).toEqual({
        width: 10,
        height: 10,
      });
    });
  });

  describe('move e centerOn', () => {
    it('não deixa o recorte sair da imagem', () => {
      const rect = { x: 100, y: 0, width: 200, height: 200 };
      expect(KwCropGeometry.move(rect, 1000, 1000, landscape)).toEqual({ ...rect, x: 200, y: 0 });
      expect(KwCropGeometry.move(rect, -1000, -5, landscape)).toEqual({ ...rect, x: 0, y: 0 });
      expect(KwCropGeometry.centerOn(rect, 390, 10, landscape).x).toBe(200);
    });
  });

  describe('resize', () => {
    it('no modo livre a alça leste mexe só na largura', () => {
      const rect = KwCropGeometry.resize(
        { x: 0, y: 0, width: 400, height: 200 },
        'e',
        -100,
        50,
        landscape,
        null,
        32,
      );
      expect(rect).toEqual({ x: 0, y: 0, width: 300, height: 200 });
    });

    it('no modo livre a alça noroeste mantém o canto sudeste parado', () => {
      const rect = KwCropGeometry.resize(
        { x: 0, y: 0, width: 400, height: 200 },
        'nw',
        50,
        20,
        landscape,
        null,
        32,
      );
      expect(rect).toEqual({ x: 50, y: 20, width: 350, height: 180 });
    });

    it('com proporção mantém a proporção pelo eixo que mais andou', () => {
      const rect = KwCropGeometry.resize(
        { x: 0, y: 0, width: 800, height: 600 },
        'nw',
        100,
        10,
        photo,
        4 / 3,
        32,
      );
      expect(rect).toEqual({ x: 100, y: 75, width: 700, height: 525 });
      expect(rect.width / rect.height).toBeCloseTo(4 / 3);
    });

    it('com proporção a alça lateral cresce a partir do centro do outro eixo', () => {
      const rect = KwCropGeometry.resize(
        { x: 100, y: 50, width: 200, height: 100 },
        'e',
        100,
        0,
        { width: 800, height: 600 },
        2,
        32,
      );
      expect(rect).toEqual({ x: 100, y: 25, width: 300, height: 150 });
    });

    it('com proporção para na borda da imagem', () => {
      const rect = KwCropGeometry.resize(
        { x: 100, y: 0, width: 200, height: 200 },
        'se',
        1000,
        1000,
        landscape,
        1,
        32,
      );
      expect(rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    });

    it('respeita o tamanho mínimo', () => {
      const free = KwCropGeometry.resize(
        { x: 0, y: 0, width: 400, height: 200 },
        'se',
        -1000,
        -1000,
        landscape,
        null,
        32,
      );
      expect(free).toEqual({ x: 0, y: 0, width: 32, height: 32 });

      const square = KwCropGeometry.resize(
        { x: 100, y: 0, width: 200, height: 200 },
        'nw',
        500,
        500,
        landscape,
        1,
        32,
      );
      expect(square).toEqual({ x: 268, y: 168, width: 32, height: 32 });
    });
  });

  describe('scale', () => {
    it('mantém o centro e desliza para dentro da imagem quando não cabe', () => {
      const rect = { x: 0, y: 0, width: 100, height: 100 };
      expect(KwCropGeometry.scale(rect, 150, landscape, 1, 32)).toEqual({
        x: 0,
        y: 0,
        width: 150,
        height: 150,
      });
      expect(
        KwCropGeometry.scale({ x: 100, y: 50, width: 100, height: 100 }, 50, landscape, 1, 32),
      ).toEqual({ x: 125, y: 75, width: 50, height: 50 });
    });

    it('no modo livre usa a proporção atual do recorte', () => {
      const rect = KwCropGeometry.scale(
        { x: 0, y: 0, width: 200, height: 100 },
        100,
        landscape,
        null,
        10,
      );
      expect(rect.width / rect.height).toBeCloseTo(2);
    });
  });

  describe('normalize', () => {
    it('aplica proporção, mínimo e limites a um valor externo', () => {
      expect(
        KwCropGeometry.normalize({ x: -50, y: 0, width: 150, height: 10 }, landscape, 1, 32),
      ).toEqual({ x: 0, y: 0, width: 150, height: 150 });
      expect(
        KwCropGeometry.normalize({ x: 390, y: 190, width: 5, height: 5 }, landscape, null, 32),
      ).toEqual({ x: 368, y: 168, width: 32, height: 32 });
    });
  });

  describe('round', () => {
    it('gera inteiros dentro da imagem e quadrado exato em 1:1', () => {
      const area = KwCropGeometry.round(
        { x: 0.5, y: 0.4, width: 199.6, height: 199.6 },
        landscape,
        1,
      );
      expect(area.width).toBe(area.height);
      expect(Number.isInteger(area.x)).toBe(true);
      expect(area.x + area.width).toBeLessThanOrEqual(400);
    });

    it('no modo livre não passa da borda ao arredondar', () => {
      const area = KwCropGeometry.round(
        { x: 0.5, y: 0, width: 399.5, height: 200 },
        landscape,
        null,
      );
      expect(area.x + area.width).toBeLessThanOrEqual(400);
    });
  });

  describe('outputSize', () => {
    it('reduz na proporção quando passa de maxSize', () => {
      expect(KwCropGeometry.outputSize({ x: 0, y: 0, width: 4000, height: 3000 }, 2048)).toEqual({
        width: 2048,
        height: 1536,
      });
    });

    it('não amplia recorte menor que maxSize', () => {
      expect(KwCropGeometry.outputSize({ x: 0, y: 0, width: 300, height: 200 }, 2048)).toEqual({
        width: 300,
        height: 200,
      });
    });
  });
});
