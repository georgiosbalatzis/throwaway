import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { expectAccessible, navigate } from './helpers'

test.describe('journey D: gallery, compare, evaluate', () => {
  test('gallery to concept and back', async ({ page }) => {
    await navigate(page, '/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('article[data-concept]')).toHaveCount(5)
    await page.getByRole('link', { name: /^Άνοιγμα: / }).first().click()
    await expect(page).toHaveURL(/\/01\/?$/)
    await page.goBack()
    await expect(page.locator('article[data-concept]')).toHaveCount(5)
  })

  test('compare chooses two concepts, device and page', async ({ page }) => {
    await navigate(page, '/compare/')
    await page.getByLabel('Πρόταση Α').selectOption('03')
    await page.getByLabel('Πρόταση Β').selectOption('04')
    await page.getByLabel('Σελίδα').selectOption('product')
    await page.getByRole('radio', { name: /Κινητό/ }).check({ force: true })
    const frames = page.locator('iframe')
    await expect(frames).toHaveCount(2)
    await expect(frames.first()).toHaveAttribute('src', /\/03\/product\/.*preview=1/)
    await expect(frames.nth(1)).toHaveAttribute('src', /\/04\/product\/.*preview=1/)
    await expect(frames.first()).toHaveAttribute('width', '390')
    await page.getByRole('radio', { name: /Στιγμιότυπα/ }).check({ force: true })
    await expect(frames).toHaveCount(0)
  })

  test('evaluate, export, reset, import', async ({ page }, testInfo) => {
    await navigate(page, '/evaluate/')
    await page.getByLabel('Όνομα αξιολογητή').fill('Μαρία')
    await page.getByRole('button', { name: 'Δημιουργία προφίλ' }).click()
    const first = page.getByRole('tabpanel', { name: /./ }).last()
    await expect(first).toBeVisible()
    await page.getByRole('group', { name: 'Συνολική πρώτη εντύπωση' }).getByText('8', { exact: true }).click()
    await page.getByRole('group', { name: 'Λογότυπο' }).getByText('6', { exact: true }).click()
    await expect(page.getByRole('group', { name: 'Ταυτότητα μάρκας' }).locator('output')).toHaveText('—')
    await expect(page.getByText('Πρόοδος: 2 από 115')).toBeVisible()
    await page.getByRole('combobox', { name: 'Προτιμώμενη', exact: true }).selectOption('02')
    await page.getByRole('combobox', { name: 'Δεύτερη επιλογή' }).selectOption('01')

    await page.getByRole('tab', { name: 'Αποτελέσματα' }).click()
    await expect(page.getByRole('table', { name: /Συνολική κατάταξη/ })).toBeVisible()
    await expect(page.getByText('Προτεινόμενη υβριδική κατεύθυνση').first()).toBeVisible()

    await page.getByRole('tab', { name: /Εξαγωγή/ }).click()
    const [json] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Λήψη JSON/ }).click()])
    const path = testInfo.outputPath(json.suggestedFilename())
    await json.saveAs(path) // works locally and over a remote browser connection
    expect(json.suggestedFilename()).toMatch(/\.json$/)
    const content = JSON.parse(await readFile(path, 'utf8'))
    expect(content.profiles[0].concepts['01'].ratings).toEqual({ 'first-impression': 8, logo: 6 })
    const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Λήψη CSV/ }).click()])
    expect(csv.suggestedFilename()).toMatch(/\.csv$/)
    const [md] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Markdown/ }).click()])
    expect(md.suggestedFilename()).toMatch(/\.md$/)

    await page.getByRole('button', { name: 'Επαναφορά αξιολόγησης' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Επαναφορά' }).click()
    await page.getByRole('tab', { name: 'Αξιολόγηση' }).click()
    await expect(page.getByText('Πρόοδος: 0 από 115')).toBeVisible()

    await page.getByRole('tab', { name: /Εξαγωγή/ }).click()
    await page.getByLabel('Αρχείο JSON').setInputFiles(path)
    await expect(page.getByText(/Η εισαγωγή ολοκληρώθηκε/)).toBeVisible()
    await page.getByRole('tab', { name: 'Αξιολόγηση' }).click()
    await expect(page.getByText('Πρόοδος: 2 από 115')).toBeVisible()

    await page.getByRole('tab', { name: /Εξαγωγή/ }).click()
    await page.getByLabel('Αρχείο JSON').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"schema":"x"}') })
    await expect(page.locator('[role=alert]', { hasText: 'Η εισαγωγή' })).toContainText('Η εισαγωγή απέτυχε')
  })

  test('blind mode hides names; presentation mode hides the LabBar', async ({ page }) => {
    await navigate(page, '/')
    await page.getByRole('button', { name: 'Τυφλή αξιολόγηση' }).click()
    await expect(page.getByRole('heading', { level: 2, name: /^Πρόταση [Α-Ε]$/ })).toHaveCount(5)
    await expect(page.getByText('Precision Engineering')).toHaveCount(0)
    await expect(page.getByText('Τεχνική Ακρίβεια')).toHaveCount(0)
    await page.getByRole('button', { name: 'Αποκάλυψη ονομάτων' }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Τεχνική Ακρίβεια' })).toBeVisible()
    await page.getByRole('button', { name: 'Τυφλή αξιολόγηση' }).click()

    await navigate(page, '/01/')
    await expect(page.getByRole('complementary', { name: 'Εργαστήριο σχεδιασμού' })).toBeVisible()
    await navigate(page, '/')
    await page.getByRole('button', { name: 'Παρουσίαση' }).click()
    await navigate(page, '/01/')
    await expect(page.getByRole('complementary', { name: 'Εργαστήριο σχεδιασμού' })).toHaveCount(0)
    await navigate(page, '/')
    await page.getByRole('button', { name: 'Έξοδος από παρουσίαση' }).click()
  })

  for (const route of ['/', '/compare/', '/evaluate/']) {
    test(`axe ${route}`, async ({ page }) => {
      await navigate(page, route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectAccessible(page)
    })
  }
})
