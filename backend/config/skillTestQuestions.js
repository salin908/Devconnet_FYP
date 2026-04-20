// Skill Test Questions for Full Stack Technologies
// Each test has 10 questions with 4 options each
// Passing score: 7/10 (70%)

export const skillTestQuestions = {
    'MERN Stack': [
        { id: 1, question: 'Which database is the "M" in MERN?', options: ['MySQL', 'MongoDB', 'MariaDB', 'Microsoft SQL'], correctAnswer: 1 },
        { id: 2, question: 'What runs the backend JavaScript code in MERN?', options: ['React', 'Express', 'Node.js', 'Next.js'], correctAnswer: 2 },
        { id: 3, question: 'Which library is primarily used to build the frontend UI in MERN?', options: ['Angular', 'Vue', 'Express', 'React'], correctAnswer: 3 },
        { id: 4, question: 'What framework simplifies server routing and middleware in Node.js?', options: ['Mongoose', 'Express', 'Axios', 'Bootstrap'], correctAnswer: 1 },
        { id: 5, question: 'How is data typically passed down from a parent to a child component in React?', options: ['State', 'Context', 'Props', 'Redux'], correctAnswer: 2 },
        { id: 6, question: 'What type of database is MongoDB?', options: ['Relational', 'NoSQL Document Store', 'Graph Database', 'Key-Value Memory'], correctAnswer: 1 },
        { id: 7, question: 'What is JSX in React?', options: ['JSON eXtension', 'JavaScript XML syntax', 'Java Serialized XML', 'JavaScript Execution'], correctAnswer: 1 },
        { id: 8, question: 'What is Express Middleware typically used for?', options: ['Rendering HTML', 'Styling UI components', 'Modifying request and response objects', 'Storing database models'], correctAnswer: 2 },
        { id: 9, question: 'Which ODM library is commonly used to model MongoDB data in Node.js?', options: ['Mongoose', 'Prisma', 'Sequelize', 'TypeORM'], correctAnswer: 0 },
        { id: 10, question: 'Which React hook is used to handle side-effects like fetching API data?', options: ['useState', 'useReducer', 'useEffect', 'useMemo'], correctAnswer: 2 }
    ],

    'MEAN Stack': [
        { id: 1, question: 'Which library/framework is used for the frontend in the MEAN stack?', options: ['React', 'Vue', 'Angular', 'Ember'], correctAnswer: 2 },
        { id: 2, question: 'What programming language does Angular natively use?', options: ['JavaScript', 'CoffeeScript', 'TypeScript', 'Dart'], correctAnswer: 2 },
        { id: 3, question: 'Which database is used in the MEAN stack?', options: ['MySQL', 'MongoDB', 'PostgreSQL', 'MariaDB'], correctAnswer: 1 },
        { id: 4, question: 'What helps Angular achieve Two-Way Data Binding?', options: ['[(ngModel)]', '{{value}}', 'v-model', 'useState'], correctAnswer: 0 },
        { id: 5, question: 'What handles backend HTTP routing in MEAN?', options: ['Angular', 'Node.js Core', 'Express.js', 'Mongoose'], correctAnswer: 2 },
        { id: 6, question: 'What Angular CLI command generates a new component?', options: ['ng build', 'ng serve', 'ng new component', 'ng generate component'], correctAnswer: 3 },
        { id: 7, question: 'What executes the backend JavaScript runtime?', options: ['Apache', 'Nginx', 'Node.js', 'Express.js'], correctAnswer: 2 },
        { id: 8, question: 'Which function is used to declare an Angular Module?', options: ['@Component', '@NgModule', '@Injectable', '@Directive'], correctAnswer: 1 },
        { id: 9, question: 'Which tool typically manages Node.js packages?', options: ['Yarn', 'Bower', 'Webpack', 'NPM'], correctAnswer: 3 },
        { id: 10, question: 'What architectural pattern does Angular heavily rely on?', options: ['MVC', 'MVVM', 'Flux', 'Microservices'], correctAnswer: 0 }
    ],

    'Python Django Stack': [
        { id: 1, question: 'Which programming language does Django use?', options: ['Ruby', 'Java', 'Python', 'Go'], correctAnswer: 2 },
        { id: 2, question: 'What design pattern does Django follow?', options: ['MVC', 'MVT', 'MVVM', 'Flux'], correctAnswer: 1 },
        { id: 3, question: 'What does ORM stand for in Django context?', options: ['Object-Relation Model', 'Object-Relational Mapping', 'Open Resource Management', 'Object Rendering Machine'], correctAnswer: 1 },
        { id: 4, question: 'Which database is configured by default for Django development?', options: ['MySQL', 'PostgreSQL', 'SQLite', 'MongoDB'], correctAnswer: 2 },
        { id: 5, question: 'Which command starts the Django local development server?', options: ['python start.py', 'django-admin startserver', 'python manage.py runserver', 'django run'], correctAnswer: 2 },
        { id: 6, question: 'Which command applies database schema changes based on models?', options: ['python manage.py makemigrations', 'python manage.py migrate', 'python manage.py apply', 'django-admin db-sync'], correctAnswer: 1 },
        { id: 7, question: 'Which file typically handles URL routing configuration in Django?', options: ['urls.py', 'routes.py', 'paths.py', 'views.py'], correctAnswer: 0 },
        { id: 8, question: 'What feature provides an out-of-the-box backend management panel?', options: ['Django REST Framework', 'Django Admin Site', 'Django CMS', 'Django Views'], correctAnswer: 1 },
        { id: 9, question: 'Which file contains the business logic that returns HTTP responses?', options: ['models.py', 'urls.py', 'views.py', 'templates.py'], correctAnswer: 2 },
        { id: 10, question: 'What is the standard templating engine used in Django?', options: ['Jinja2', 'Django Template Language (DTL)', 'Pug', 'Handlebars'], correctAnswer: 1 }
    ],

    'LAMP Stack': [
        { id: 1, question: 'What operating system does the "L" in LAMP stand for?', options: ['Laravel', 'Litespeed', 'Linux', 'Lisp'], correctAnswer: 2 },
        { id: 2, question: 'What web server is used in the LAMP stack?', options: ['Nginx', 'Apache', 'IIS', 'Tomcat'], correctAnswer: 1 },
        { id: 3, question: 'Which relational database is the "M" in LAMP?', options: ['MongoDB', 'Microsoft SQL', 'MySQL', 'Memcached'], correctAnswer: 2 },
        { id: 4, question: 'Which backend programming language is traditionally used in the LAMP stack?', options: ['Python', 'Perl', 'PHP', 'Ruby'], correctAnswer: 2 },
        { id: 5, question: 'What tag is used to enclose PHP code?', options: ['<php>...</php>', '<?php ... ?>', '<script type="php">...', '<% ... %>'], correctAnswer: 1 },
        { id: 6, question: 'Which PHP superglobal is used to collect URL query string data?', options: ['$_POST', '$_REQUEST', '$_SERVER', '$_GET'], correctAnswer: 3 },
        { id: 7, question: 'What SQL command is used to insert a new row in MySQL?', options: ['ADD NEW', 'INSERT INTO', 'PUT INTO', 'CREATE ROW'], correctAnswer: 1 },
        { id: 8, question: 'Which MySQL keyword defines a column that uniquely identifies each row?', options: ['UNIQUE KEY', 'PRIMARY ID', 'PRIMARY KEY', 'FOREIGN KEY'], correctAnswer: 2 },
        { id: 9, question: 'What command can restart the Apache web server on Linux?', options: ['systemctl restart apache2', 'apache.exe restart', 'restart-web', 'service npm restart'], correctAnswer: 0 },
        { id: 10, question: 'Which PHP extension is recommended for interacting with MySQL securely?', options: ['mysql', 'mysqli / PDO', 'mysql_secure', 'db_connect'], correctAnswer: 1 }
    ]
};

export const PASSING_SCORE_PERCENTAGE = 70;
export const TOTAL_QUESTIONS = 10;
export const PASSING_SCORE = Math.ceil((PASSING_SCORE_PERCENTAGE / 100) * TOTAL_QUESTIONS); // 7 out of 10

export const AVAILABLE_TECHNOLOGIES = ['MERN Stack', 'MEAN Stack', 'Python Django Stack', 'LAMP Stack'];
