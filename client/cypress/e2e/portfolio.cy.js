// End-to-end tests for the full-stack portfolio (React + Express API + JSON-file database).
//
// Before running:
//   1. Start the app:  cd client && npm run dev
//   2. ADMIN_EMAIL / ADMIN_PASSWORD must be set in the project .env (the admin is created on start)
// Then:  npm run cy:open   (watch it run)   or   npm run cy:run   (headless + video)
//
// Every test record uses a unique name, and the tests delete what they create.

const stamp = Date.now()

const testUser = {
  name: 'Cypress Test User',
  email: `cypress.user.${stamp}@example.com`,
  password: 'secret123',
}

const testContact = {
  firstName: 'Cypress',
  lastName: `Visitor${stamp}`,
  email: `cypress.contact.${stamp}@example.com`,
}

const projectTitle = `Cypress Test Project ${stamp}`

describe('Visitor (not signed in)', () => {
  it('opens every portfolio page from the navbar', () => {
    cy.visit('/')
    cy.contains('h1', 'Hesham Aryan').should('be.visible')

    const pages = [
      ['About', '/about', 'About Me.'],
      ['Projects', '/projects', 'My Projects.'],
      ['Education', '/education', 'Education & Growth.'],
      ['Services', '/services', 'My Services.'],
      ['Contact', '/contact', 'Contact Me.'],
      ['Home', '/', 'Hesham Aryan.'],
    ]

    pages.forEach(([link, path, heading]) => {
      cy.get('.nav-links').contains('a', link).click()
      cy.location('pathname').should('eq', path)
      cy.contains('h1', heading).should('be.visible')
    })
  })

  it('sends the contact form and saves the message', () => {
    cy.visit('/contact')
    cy.get('#firstName').type(testContact.firstName)
    cy.get('#lastName').type(testContact.lastName)
    cy.get('#contactNumber').type('416-555-0100')
    cy.get('#email').type(testContact.email)
    cy.get('#message').type('Test message sent by Cypress.')
    cy.contains('button', 'Send Message').click()

    cy.contains('Your message was sent').should('be.visible')
    cy.get('#firstName').should('have.value', '') // form was cleared
  })

  it('cannot open the admin page (redirected to Sign In)', () => {
    cy.visit('/admin')
    cy.location('pathname').should('eq', '/signin')
  })
})

describe('Regular user account', () => {
  it('signs up, then is sent to Sign In with a success message', () => {
    cy.visit('/signup')
    cy.get('#name').type(testUser.name)
    cy.get('#email').type(testUser.email)
    cy.get('#password').type(testUser.password)
    cy.get('#confirmPassword').type('not-the-same')
    cy.contains('button', 'Create Account').click()
    cy.contains('Passwords do not match').should('be.visible')

    cy.get('#confirmPassword').clear().type(testUser.password)
    cy.contains('button', 'Create Account').click()

    cy.location('pathname').should('eq', '/signin')
    cy.contains('Account created! Please sign in.').should('be.visible')
    cy.get('#email').should('have.value', testUser.email)
  })

  it('shows an error for a wrong password', () => {
    cy.visit('/signin')
    cy.get('#email').type(testUser.email)
    cy.get('#password').type('wrong-password')
    cy.contains('button', 'Sign In').click()
    cy.contains("Email and password don't match").should('be.visible')
  })

  it('signs in as a user who can view but not edit, then signs out', () => {
    cy.signIn(testUser.email, testUser.password)
    cy.get('.nav-user').should('contain', testUser.name).and('contain', 'user')
    cy.get('.nav-links').contains('a', 'Admin').should('not.exist')

    cy.visit('/projects')
    cy.get('.project-card').should('have.length.at.least', 3)
    cy.get('.admin-toolbar').should('not.exist')

    cy.visit('/admin')
    cy.contains('Admins only.').should('be.visible')

    cy.signOut()
  })
})

describe('Admin', () => {
  beforeEach(() => {
    cy.signInAsAdmin()
  })

  it('adds, edits and deletes a project', () => {
    cy.visit('/projects')
    cy.get('.admin-toolbar').contains('button', '+ Add').click()

    cy.get('#project-title').type(projectTitle)
    cy.get('#project-firstname').type('Cypress')
    cy.get('#project-lastname').type('Test')
    cy.get('#project-email').type('cypress.project@example.com')
    cy.get('#project-completion').type('2026-12-15')
    cy.get('#project-description').type('Created by an automated Cypress test.')
    cy.contains('button', 'Add Project').click()

    // Created: shows on the page with the right date
    cy.contains('.project-card', projectTitle)
      .should('be.visible')
      .and('contain', 'Dec 15, 2026')

    // Edit
    cy.contains('.project-card', projectTitle).contains('button', 'Edit').click()
    cy.get('#project-description').clear().type('Edited by Cypress.')
    cy.contains('button', 'Save Changes').click()
    cy.contains('.project-card', projectTitle).should('contain', 'Edited by Cypress.')

    // Still there after a reload = saved in the database
    cy.reload()
    cy.contains('.project-card', projectTitle).should('contain', 'Edited by Cypress.')

    // Delete (Cypress accepts the confirm() popup automatically)
    cy.contains('.project-card', projectTitle).contains('button', 'Delete').click()
    cy.contains('.project-card', projectTitle).should('not.exist')
  })

  it('sees the contact message and the new user, then cleans them up', () => {
    cy.visit('/admin')
    cy.contains('h1', 'Admin').should('be.visible')

    // Contact message sent by the visitor test
    cy.contains('tr', testContact.email).should('contain', testContact.lastName)
    cy.contains('tr', testContact.email).contains('button', 'Delete').click()
    cy.contains('tr', testContact.email).should('not.exist')

    // User created by the sign-up test
    cy.contains('tr', testUser.email).should('contain', 'user')
    cy.contains('tr', testUser.email).contains('button', 'Delete').click()
    cy.contains('tr', testUser.email).should('not.exist')
  })
})
