# frozen_string_literal: true

require File.expand_path('../test_helper', __dir__)

# Texts that were still English
class TranslationsTest < ActiveSupport::TestCase
  # Words that are not the term of Redmine, or not the term the other texts use
  OTHER_WORDS = {
    'nl' => /\btaken\b|taakkolom/i,
    'fr' => /(?<!sous-)tâches\b/i,
    'de' => /Teilaufgaben|Themen/,
    'es' => /(?<!sub)tareas\b/i
  }.freeze
  TEXTS = {
    'fr' => {
      'label_issue_view_columns_relation_types' => 'Types de relation',
      'label_issue_view_columns_relation_types_tab' => 'Types de relation',
      'label_issue_view_columns_project_relation_types' => 'Types de relation supplémentaires par projet',
      'label_issue_view_columns_all_relations' => 'Toutes les relations'
    },
    'de' => {
      'label_issue_view_columns_group_relations_by_type' => 'Verknüpfte Tickets nach Beziehungstyp gruppieren',
      'label_issue_view_columns_relation_types' => 'Beziehungstypen',
      'label_issue_view_columns_relation_types_tab' => 'Beziehungstypen',
      'label_issue_view_columns_project_relation_types' => 'Zusätzliche Beziehungstypen pro Projekt'
    },
    'es' => {
      'label_issue_view_columns_relation_types' => 'Tipos de relación',
      'label_issue_view_columns_relation_types_tab' => 'Tipos de relación',
      'label_issue_view_columns_project_relation_types' => 'Tipos de relación adicionales por proyecto',
      'label_issue_view_columns_all_relations' => 'Todas las relaciones'
    }
  }.freeze

  TEXTS.each do |locale, texts|
    define_method("test_#{locale}_texts_are_translated") do
      texts.each { |key, text| assert_equal text, ::I18n.t(key, locale: locale), key }
    end
  end

  def test_the_module_and_its_permissions_have_a_text
    assert_empty %w[permission_manage_issue_view_columns project_module_issue_view_columns] - texts('en').keys
  end

  OTHER_WORDS.each do |locale, words|
    define_method("test_#{locale}_uses_one_word_for_every_term") do
      assert_empty texts(locale).select { |_, text| text.match?(words) }
    end
  end

  private

  # Every text of this plugin in one language: { 'label_x' => 'X', 'label_y.one' => 'Y' }
  def texts(locale)
    flatten(YAML.load_file(File.expand_path("../../config/locales/#{locale}.yml", __dir__))[locale])
  end

  def flatten(tree, prefix = nil)
    tree.each_with_object({}) do |(key, value), all|
      path = [prefix, key].compact.join('.')
      value.is_a?(Hash) ? all.merge!(flatten(value, path)) : all[path] = value.to_s
    end
  end
end
