import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { CourseMap, LearningDashboard } from '../components/Learning';
export default function Home(){return <Layout title="Инженерная школа Game Development" description="Интерактивная документация по 3D-разработке игр">
<main className="learn-home"><header className="learn-hero"><div className="lab-kicker">GAME DEVELOPMENT / COMPUTER GRAPHICS / ENGINEERING</div><h1>Понимай, как<br/>работают игры.</h1><p>От первого кадра до собственного движка. Изучай внутренние механизмы, экспериментируй и создавай игры на JavaScript.</p><div className="hero-actions"><Link className="button button--primary button--lg" to="/docs/learning/01-beginner/">Открыть Beginner</Link><Link className="button button--secondary button--lg" to="/labs/">Практика</Link><Link className="button button--secondary button--lg" to="/assessment/">Итоговое испытание</Link></div><p className="preview-note">Версия в разработке · учебные материалы с отметкой preview ещё проходят проверку.</p></header><LearningDashboard/><h2>Путь разработчика</h2><CourseMap/></main></Layout>;}
