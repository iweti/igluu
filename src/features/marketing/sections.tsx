import {
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronRight,
  CircleCheck,
  Clock3,
  Heart,
  MessageCircle,
  Scissors,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { Badge, ButtonLink } from "@/components/ui/primitives";
import { liveMode } from "@/lib/igluu/mode";
import Link from "next/link";
import { ProductPreview } from "./product-preview";

export function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-kicker">
            <CalendarDays size={16} /> Agendamento e gestão
          </p>
          <h1>
            Sua agenda em ordem. <em>Seu dia mais leve.</em>
          </h1>
          <p className="hero-description">
            {liveMode
              ? "Seus clientes agendam online, e você acompanha as reservas na agenda do seu negócio."
              : "Organize horários, clientes e equipe em um só lugar. Seus clientes agendam online, e você acompanha cada atendimento."}
          </p>
          <div className="hero-actions">
            <ButtonLink href="/agendar">
              <CalendarDays size={17} />
              {liveMode ? "Abrir agendamento" : "Testar agendamento"}
            </ButtonLink>
            <ButtonLink href="/login" variant="secondary">
              {liveMode ? "Acessar painel" : "Explorar o painel"}{" "}
              <ArrowUpRight size={17} />
            </ButtonLink>
          </div>
          {liveMode ? null : (
            <p className="hero-demo">Demonstração com dados fictícios.</p>
          )}
        </div>
        <div className="hero-visual">
          <ProductPreview />
        </div>
      </div>
    </section>
  );
}

export function BusinessStrip() {
  return (
    <section className="business-strip" id="negocios">
      <div className="container">
        <p>Para quem atende com hora marcada</p>
        <div>
          {[
            { icon: Scissors, title: "Barbearias" },
            { icon: Sparkles, title: "Salões de beleza" },
            { icon: Heart, title: "Clínicas de estética" },
            { icon: Users, title: "Estúdios" },
          ].map(({ icon: Icon, title }) => (
            <span key={title}>
              <Icon size={22} strokeWidth={1.5} />
              {title}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const bookingFeature = {
  icon: CalendarDays,
  title: "Agendamento online",
  description:
    "Serviços, profissionais e horários disponíveis em um fluxo simples para o seu cliente.",
  href: "/agendar",
};

const features = liveMode
  ? [
      bookingFeature,
      {
        icon: CircleCheck,
        title: "Agenda do dono",
        description: "Consulte as reservas por negócio e por data.",
        href: "/login",
      },
    ]
  : [
      bookingFeature,
      {
        icon: Wallet,
        title: "Gestão financeira",
        description:
          "Receita prevista, atendimentos e uma visão financeira para acompanhar a rotina.",
        href: "/login",
      },
      {
        icon: Users,
        title: "Equipe e clientes",
        description:
          "Uma visão completa para o dono e uma agenda objetiva para quem atende.",
        href: "/login",
      },
    ];

export function Features() {
  return (
    <section className="section features-section" id="solucoes">
      <div className="container">
        <div className="section-heading">
          <h2>Da agenda à gestão do negócio</h2>
          <p>Organize os atendimentos e acompanhe a operação em um só lugar.</p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, description, href }) => (
            <article className="feature-card" key={title}>
              <span className="feature-icon">
                <Icon size={25} strokeWidth={1.7} />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
              <Link href={href}>
                {href === "/agendar" ? "Ver agendamento" : "Ver no painel"}
                <ArrowUpRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Workflow() {
  return (
    <section className="section workflow-section" id="como-funciona">
      <div className="container workflow-grid">
        <div>
          <h2>Como funciona o agendamento</h2>
          <p className="section-description">
            Compartilhe o link de agendamento e acompanhe as reservas na agenda
            do seu negócio.
          </p>
          <ButtonLink href="/agendar" variant="secondary" arrow>
            Experimentar o agendamento
          </ButtonLink>
        </div>
        <div className="workflow-steps">
          {[
            {
              title: "Escolha do serviço",
              text: "O cliente encontra a unidade, escolhe o serviço e o profissional.",
              icon: Scissors,
            },
            {
              title: "Escolha do horário",
              text: "Datas e horários organizados, com um resumo antes de confirmar.",
              icon: Clock3,
            },
            {
              title: "Confirmação da reserva",
              text: liveMode
                ? "A reserva aparece na agenda do dono."
                : "O agendamento aparece na agenda e na visão da sua equipe.",
              icon: CircleCheck,
            },
          ].map(({ title, text, icon: Icon }, i) => (
            <article className="workflow-step" key={title}>
              <span className="step-index">{i + 1}</span>
              <div>
                <span className="step-icon">
                  <Icon size={21} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Growth() {
  if (liveMode) return null;

  return (
    <section className="section growth-section">
      <div className="container growth-grid">
        <div className="growth-art">
          <div className="growth-mini-header">
            <span>
              <TrendingUp size={18} /> Visão do negócio
            </span>
            <Badge tone="green">Dados de exemplo</Badge>
          </div>
          <div className="growth-amount">
            <span>Receita dos atendimentos</span>
            <strong>
              R$ 4.820<span>,00</span>
            </strong>
          </div>
          <div
            className="growth-chart"
            role="img"
            aria-label="Gráfico ilustrativo de receita semanal"
          >
            {[30, 46, 38, 65, 52, 81, 70, 96, 77, 88, 100, 91].map(
              (height, i) => (
                <div key={i}>
                  <i style={{ height: `${height}%` }} />
                </div>
              ),
            )}
          </div>
          <div className="growth-months">
            <span>Organizar</span>
            <span>Acompanhar</span>
            <strong>Crescer ↗</strong>
          </div>
          <div className="growth-message">
            <span>
              <MessageCircle size={19} />
            </span>
            <div>
              <strong>Um cuidado que continua.</strong>
              <p>Lembretes e novas oportunidades na evolução do produto.</p>
            </div>
            <Badge>Próxima etapa</Badge>
          </div>
        </div>
        <div>
          <h2>Acompanhe seu negócio</h2>
          <p className="section-description">
            Veja os atendimentos e as receitas do mês no painel de gestão.
          </p>
          <ul className="check-list">
            <li>
              <Check size={18} /> Indicadores de agendamentos e ocupação
            </li>
            <li>
              <Check size={18} /> Clientes, serviços e equipe organizados
            </li>
            <li>
              <Check size={18} /> Lista de espera para visualizar oportunidades
            </li>
          </ul>
          <div className="roadmap-callout">
            <Sparkles size={19} />
            <p>
              <strong>No horizonte:</strong> lembretes por WhatsApp, recuperação
              automática de horários e fidelização. Recursos previstos para as
              próximas etapas.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Plans() {
  return (
    <section className="section plans-section" id="planos">
      <div className="container">
        <div className="section-heading centered">
          <h2>
            {liveMode ? "Recursos disponíveis" : "O que está na demonstração"}
          </h2>
          <p>
            {liveMode
              ? "Reserve um horário online ou consulte a agenda do seu negócio."
              : "Explore os recursos do igluu em uma demonstração navegável."}
          </p>
        </div>
        <div className="plan-panel">
          <div className="plan-intro">
            <span className="plan-icon">
              <CheckCheck size={27} />
            </span>
            <h3>Agendamento e gestão</h3>
            <p>
              {liveMode
                ? "Entre com a conta de dono para ver suas reservas."
                : "Explore o fluxo do cliente e os painéis da equipe."}
            </p>
            <ButtonLink href={liveMode ? "/login" : "/cadastro"} arrow>
              {liveMode ? "Acessar painel" : "Explorar a demonstração"}
            </ButtonLink>
            <small>
              Apresentação de recursos. Sem contratação nesta etapa.
            </small>
          </div>
          <div className="plan-features">
            <p className="eyebrow">
              {liveMode ? "AGENDAMENTO E AGENDA" : "CONHEÇA NA ETAPA VISUAL"}
            </p>
            <ul>
              {(liveMode
                ? [
                    "Página de agendamento para seus clientes",
                    "Horários calculados em tempo real",
                    "Consulta de reservas por data",
                  ]
                : [
                    "Página de agendamento para seus clientes",
                    "Agenda organizada por profissional",
                    "Dashboard do dono e visão da equipe",
                    "Cadastro de clientes, serviços e profissionais",
                    "Visão financeira com dados demonstrativos",
                    "Painel visual da lista de espera",
                  ]
              ).map((text) => (
                <li key={text}>
                  <CircleCheck size={18} />
                  {text}
                </li>
              ))}
            </ul>
            <div className="plan-next">
              <span>EM EVOLUÇÃO</span>
              <p>
                Edição da agenda, acesso da equipe e automações estão previstos
                para as próximas etapas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FAQ() {
  const questions = [
    [
      "Para quais negócios o igluu está sendo pensado?",
      "Barbearias, salões de beleza, clínicas de estética e outros negócios que trabalham com atendimentos agendados.",
    ],
    [
      "Posso experimentar o fluxo de agendamento?",
      liveMode
        ? "Sim. Escolha um estabelecimento, serviço, profissional e horário para reservar."
        : "Sim. A demonstração permite escolher unidade, serviço, profissional, data e horário. Use dados fictícios: os agendamentos são demonstrativos e ficam apenas neste navegador.",
    ],
    [
      "Minha equipe terá uma visão própria?",
      liveMode
        ? "A agenda está disponível para o dono. A visão individual dos funcionários está prevista para uma etapa futura."
        : "Sim. Na tela de acesso, escolha o perfil de funcionário para conhecer a agenda individual e os status dos atendimentos.",
    ],
    [
      "Os lembretes por WhatsApp já estão disponíveis?",
      "Ainda não. O envio de mensagens, a recuperação automática de horários e as demais automações estão previstos para uma etapa futura.",
    ],
    [
      "Como conhecer os planos e os valores?",
      "Esta etapa apresenta os recursos do produto. Preços, condições comerciais e contratação ainda serão definidos.",
    ],
  ];
  return (
    <section className="section faq-section" id="duvidas">
      <div className="container faq-grid">
        <div>
          <h2>Perguntas frequentes</h2>
        </div>
        <div className="faq-list">
          {questions.map(([question, answer], i) => (
            <details key={question} open={i === 0}>
              <summary>
                {question}
                <span>+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="final-cta">
      <div className="container">
        <div>
          <h2>Experimente o igluu</h2>
          <p>
            {liveMode
              ? "Acompanhe as reservas do seu negócio."
              : "Explore a agenda com dados de demonstração."}
          </p>
        </div>
        <div>
          <ButtonLink href={liveMode ? "/login" : "/cadastro"}>
            {liveMode ? "Acessar painel" : "Criar conta demonstrativa"}
          </ButtonLink>
          <Link href="/agendar">
            Ou veja como seu cliente agenda <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SubpageHero({
  eyebrow,
  title,
  accent,
  description,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
}) {
  return (
    <section className="subpage-hero">
      <div className="container">
        <p className="eyebrow">{eyebrow}</p>
        <h1>
          {title}
          <br />
          <em>{accent}</em>
        </h1>
        <p>{description}</p>
        <ButtonLink href="/agendar" arrow>
          Conhecer a experiência
        </ButtonLink>
      </div>
    </section>
  );
}
