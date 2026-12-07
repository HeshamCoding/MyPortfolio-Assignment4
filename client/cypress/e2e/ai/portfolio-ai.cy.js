// AI-powered E2E test using cy.prompt() (Cypress AI).
// cy.prompt turns plain-English steps into real Cypress commands, and shows you the code it wrote.
//
// Requirements: a free Cypress Cloud account. Run "npm run cy:ai", log in to Cypress Cloud
// inside the Cypress app when asked, then click this spec. Use "Code" in the Command Log
// to view or export the Cypress code the AI generated.

describe('AI-generated tests (cy.prompt)', () => {
  it('a visitor sends a message from the Contact page', () => {
    cy.prompt([
      'visit the /contact page',
      'type "AI" in the First Name field',
      'type "Test" in the Last Name field',
      'type "ai.test@example.com" in the Email Address field',
      'type "Message written by cy.prompt" in the Message field',
      'click the "Send Message" button',
      'verify the text "Your message was sent" is visible',
    ])
  })

  it('the admin signs in and sees the Admin panel', () => {
    cy.env(['ADMIN_EMAIL', 'ADMIN_PASSWORD']).then(({ ADMIN_EMAIL, ADMIN_PASSWORD }) => {
      // Placeholder values are filled in at run time and never sent to the AI
      cy.prompt(
        [
          'visit the /signin page',
          'type {{email}} in the Email Address field',
          'type {{password}} in the Password field',
          'click the "Sign In" button',
          'click the "Admin" link in the navigation bar',
          'verify the heading contains "Admin Panel"',
          'verify the text "Messages" is visible',
        ],
        { placeholders: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } },
      )
    })
  })
})
