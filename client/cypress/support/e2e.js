// Custom commands used by the E2E tests

// Sign in through the Sign In page
Cypress.Commands.add('signIn', (email, password) => {
  cy.visit('/signin')
  cy.get('#email').clear().type(email)
  cy.get('#password').type(password, { log: false }) // don't show the password in the log
  cy.contains('button', 'Sign In').click()
  cy.get('.nav-user').should('be.visible')
})

// Sign in as the admin (credentials come from .env through cy.env)
Cypress.Commands.add('signInAsAdmin', () => {
  cy.env(['ADMIN_EMAIL', 'ADMIN_PASSWORD']).then(({ ADMIN_EMAIL, ADMIN_PASSWORD }) => {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in the project .env file')
    }
    cy.signIn(ADMIN_EMAIL, ADMIN_PASSWORD)
  })
})

Cypress.Commands.add('signOut', () => {
  cy.contains('button', 'Sign Out').click()
  cy.contains('a', 'Sign In').should('be.visible')
})
