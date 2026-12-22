import { forwardRef } from 'react';

// The quick CV is always in English, like the original.
export const CvDialog = forwardRef(function CvDialog(_, ref) {
  const close = () => ref.current?.close();
  return (
    <dialog id="cvd" ref={ref} dir="ltr" lang="en" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="bar"><b>Shouq Alkanhal · CV</b><a className="cvdl" href="ShouqAlkanhal_PM_CV.pdf" download="ShouqAlkanhal_PM_CV.pdf">Download PDF ↓</a><button type="button" id="cvx" aria-label="Close" onClick={close}>✕</button></div>
      <article>
        <div>
          <h2>Shouq Alkanhal</h2>
          <p className="m">Project Management Specialist · IT Project Management · Riyadh, Saudi Arabia</p>
          <p className="m">shouqalkanhal@gmail.com · linkedin.com/in/shouqalkanhal</p>
        </div>
        <p>Project Coordinator with a strong foundation in software engineering and hands-on Agile delivery experience. Skilled in managing multiple construction and operational projects, coordinating cross-functional teams, and driving on-time, scalable delivery.</p>
        <h3>Experience</h3>
        <div>
          <h4>Namq Company · Project Coordinator</h4>
          <p className="m">Riyadh · Nov 2025 – Present</p>
          <ul>
            <li>Coordinated 10+ concurrent construction and operational projects, keeping scope and timeline aligned by building a centralized tracking system and standardized status reporting.</li>
            <li>Led communication between stakeholders, consultants and internal teams, resolving issues and maintaining project flow.</li>
            <li>Reduced issue-resolution turnaround by 20% by serving as the single point of communication and escalating blockers early.</li>
            <li>Tracked progress and risks, supporting on-time delivery of key milestones; maintained structured project documentation and reporting.</li>
          </ul>
        </div>
        <div>
          <h4>Waseel Company · Software Engineer Intern</h4>
          <p className="m">Riyadh · Jun 2024 – Aug 2024</p>
          <ul>
            <li>Developed and optimized responsive web apps using React.js and JavaScript; integrated and debugged RESTful APIs.</li>
            <li>Collaborated in Agile teams (stand-ups, sprint planning, code reviews) and managed repositories via GitHub.</li>
          </ul>
        </div>
        <h3>Education</h3>
        <div>
          <h4>Prince Sattam Bin Abdulaziz University · B.S. Computer Science</h4>
          <p className="m">Alkharj · Sep 2019 – Aug 2024 · FYP1 First Place, Computer Science category (Dec 2023)</p>
        </div>
        <h3>Skills</h3>
        <p><b>Project &amp; delivery:</b> Agile &amp; Scrum, stakeholder coordination, timeline &amp; milestone tracking, risk &amp; issue management, reporting</p>
        <p><b>Technical:</b> JavaScript, React.js, HTML/CSS, Tailwind, Node.js, REST APIs, SQL, Jira, Git/GitHub, Postman, Figma</p>
        <p><b>Collaboration:</b> cross-functional coordination, technical &amp; business bridging, problem-solving &amp; decision support</p>
        <h3>Projects</h3>
        <div>
          <h4>Startup Arena · React, Tailwind, Node.js, MongoDB, Zoom API</h4>
          <ul>
            <li>Interactive platform where founders share ideas and gather community feedback; ideas with 100+ upvotes advance to a Featured Stage for investor visibility.</li>
            <li>In-app scheduling and live, recorded investor meetings through the Zoom API.</li>
          </ul>
        </div>
        <div>
          <h4>Fikrat · React, MockAPI, role-based access, Tailwind CSS</h4>
          <ul>
            <li>Multi-role web app for managing graduation projects, with admin, student and teacher dashboards.</li>
            <li>Idea submission and approval, domain-validated account creation and team assignment.</li>
          </ul>
        </div>
        <h3>Courses &amp; volunteering</h3>
        <p>Tuwaiq Academy: JavaScript Bootcamp (Jul 2025), Front-End Development with React (Apr 2025), Software as a Service (Feb 2025), Software Development Lifecycle / Scrum (Jan 2025) · Meta: Programming with JavaScript (2024)</p>
        <p>MASAR · Web Development Volunteer (Mar 2025 – Mar 2026) · Languages: Arabic, English</p>
      </article>
    </dialog>
  );
});
