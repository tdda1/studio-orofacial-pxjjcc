/* Studio Orofacial · conteúdo do site (v4, 17/12/2026: petróleo, mármore e pérola; referências Vetra + Aurelia).
   Tudo o que aparece na faixa, na vitrine, no detalhe e nos temas sai daqui.
   Fontes: ficha e complemento da pesquisa (16/12/2026). Textos dos tratamentos: genéricos, a validar com a clínica. */
window.ORO = {
  marca: 'Studio Orofacial',
  whatsapp: '5527999886073',
  telefone: '(27) 99988-6073',
  endereco: 'Av. Mestre Álvaro, Colina de Laranjeiras, Serra, ES',
  cep: '29167-083',
  horario: 'Segunda a sexta, das 8h às 22h',
  mapa: 'https://www.google.com/maps/place/?q=place_id:ChIJ0RzaVEgfuAARIXnAPXdp5h8',
  instagram: 'https://www.instagram.com/studioarthursantana/',
  google: { nota: '5,0', total: '2.011', data: '16/12/2026' },

  // Código de Ética Odontológica (Res. CFO-118/2012): avaliação transcrita só se a clínica decidir ligar.
  // A avaliação nº 2 do levantamento ficou de fora porque cita "condições e possibilidades de pagamento" (art. 44, I).
  avaliacoesTranscritas: false,
  avaliacoes: [
    { quando: 'há 2 meses', texto: 'No espaço, a gente realmente se sente em casa! Todos são extremamente receptivos, comunicativos e carismáticos, o que torna a experiência ainda mais especial. A clínica tem um cheirinho maravilhoso e único (…). É sempre um prazer estar aqui.' },
    { quando: 'há 1 mês', texto: 'Fui a uma avaliação por conta das recomendações aqui do Google, mas sem grandes expectativas, sai de lá com contrato fechado rs. E isso por conta da qualidade de atendimento, foram super atenciosos e prestativos.' }
  ],

  // temas que o Google destaca na ficha; "foto" só onde há foto da própria clínica que combina com o tema
  temas: [
    { n: 11, nome: 'ambiente', foto: 'tema-ambiente-900.webp', alt: 'Relógio de parede e encosto da cadeira no consultório' },
    { n: 10, nome: 'simpáticos' },
    { n: 9, nome: 'WhatsApp' },
    { n: 8, nome: 'segurança' },
    { n: 6, nome: 'café', foto: 'tema-cafe-700.webp', alt: 'Estante do café com taças, bebedouro e luz quente' }
    // "excelência" (5) também aparece na ficha, mas é palavra proibida pelo padrão de sites: fica fora
  ],

  capitulos: [
    { id: 'reabilitar', nome: 'Reabilitar', frase: 'Dentes de volta, com <em>planejamento</em>.' },
    { id: 'desenhar', nome: 'Desenhar', frase: 'O desenho do sorriso, no seu <em>tempo</em>.' },
    { id: 'harmonizar', nome: 'Harmonizar', frase: 'O rosto <em>acompanha</em>.' }
  ],

  // cores: [clara, forte] (degradê do detalhe e halo do cartão); foco: ponto da foto que fica à vista na coluna estreita
  itens: [
    { id: 'implantes-dentarios', nome: 'Implantes dentários', cap: 'reabilitar', cores: ['#E6EEEF', '#2F6670'], foco: '52% 50%',
      desc: 'Reposição da raiz do dente com um pino, sobre o qual é instalada a coroa.',
      destaques: ['Exames antes da indicação', 'Cada etapa explicada antes de começar', 'Retornos ao longo da cicatrização'] },
    { id: 'protese-oral', nome: 'Prótese Oral', cap: 'reabilitar', cores: ['#EDEFEA', '#4D6A5D'], foco: '62% 50%',
      desc: 'Peças fixas ou removíveis, feitas sob medida para repor um ou mais dentes.',
      destaques: ['Fixa ou removível, conforme o caso', 'Moldagem e provas antes da entrega', 'Orientação de higiene em casa'] },
    { id: 'lentes-de-contato', nome: 'Lentes de Contato', cap: 'desenhar', cores: ['#EEF1F3', '#53707A'], foco: '30% 50%',
      desc: 'Lâminas finas aplicadas na frente dos dentes para ajustar forma e cor.',
      destaques: ['Desenho do sorriso discutido antes', 'Indicação confirmada no consultório', 'Manutenção com revisões periódicas'] },
    { id: 'facetas-em-resina-composta', nome: 'Facetas em Resina Composta', cap: 'desenhar', cores: ['#EEF0EE', '#3D6660'], foco: '55% 50%',
      desc: 'Camadas de resina modeladas sobre o dente para corrigir forma, cor ou pequenas fraturas.',
      destaques: ['Feitas em consultório', 'Ajuste fino de forma e tom', 'Polimento de rotina'] },
    { id: 'ortodontia', nome: 'Ortodontia', cap: 'desenhar', cores: ['#E7EDF2', '#2E5872'], foco: '50% 50%',
      desc: 'Correção da posição dos dentes e da mordida com aparelho, em fases acompanhadas.',
      destaques: ['Análise da mordida', 'Tipo de aparelho escolhido com você', 'Consultas de manutenção'] },
    { id: 'harmonizacao-facial', nome: 'Harmonização Facial', cap: 'harmonizar', cores: ['#F0EEEF', '#5B5F6E'], foco: '30% 50%',
      desc: 'Procedimentos no rosto pensados em conjunto com o sorriso, respeitando os seus traços.',
      destaques: ['Leitura do rosto e do sorriso juntos', 'Sessões por fases', 'Conversa franca sobre limites'] }
  ],

  // formulário de agendamento em etapas: o quê → quando → nome → confirmação (nada fica guardado no site)
  periodos: [
    { id: 'manha', nome: 'Manhã', faixa: '8h às 12h' },
    { id: 'tarde', nome: 'Tarde', faixa: '12h às 18h' },
    { id: 'noite', nome: 'Noite', faixa: '18h às 22h' }
  ],

  preco: 'Sob consulta',
  notaEspecialidades: 'Especialidades e profissionais a confirmar com a clínica.'
};
