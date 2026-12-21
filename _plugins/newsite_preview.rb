require 'set'
# Development only. Reuse the published articles and specialist journeys without
# duplicating their source files or registering production redirects.
module NewsitePreview
  MERGES = {
    '/work-order-software/' => '/work-order-management-software/',
    '/facilities-management-maintenance/' => '/facility-management-software/',
    '/cmms-kpi-performance-indicators/' => '/reporting/',
    '/iot-condition-monitoring/' => '/iot-maintenance-software/'
  }.freeze

  class Resources < Jekyll::Generator
    def generate(site)
      return unless site.config['preview_navigation']
      site.pages.dup.each do |source|
        url = source.url
        layout = case url
                 when %r{\A/blog/[^/]+/\z}, '/privacy-policy/', '/cookie-policy/', '/product-updates/',
                      '/maintenance-checklists/', '/switching-from-spreadsheets-to-cmms/'
                   'newsite-guide'
                 when '/maintenance-assessment/', '/audit-readiness-assessment/'
                   'assessment'
                 when '/lp/director/audit-ready-maintenance-checklist/', '/lp/replace-spreadsheets-with-cmms/'
                   'newsite-campaign'
                 else next
                 end
        page = Jekyll::PageWithoutAFile.new(site, site.source, "newsite#{url}", 'index.html')
        page.data = source.data.slice('title', 'description', 'image', 'meta_title', 'audit_assessment')
        page.data.merge!('layout' => layout, 'permalink' => "/newsite#{url}", 'sitemap' => false,
          'robots' => 'noindex, nofollow', 'canonical_url' => "https://www.smartspanner.com#{url}",
          'no_sales' => true, 'links' => source.data['related_links'] || [
            { 'title' => 'Maintenance guides', 'url' => '/blog/' },
            { 'title' => 'Contact us', 'url' => '/contact/' }
          ])
        page.data['image'] ||= '/assets/img/features/asset-record.png'
        page.content = source.content.dup
        case url
        when '/maintenance-assessment/'
          page.content.sub!('data-baseurl="{{ site.baseurl }}"', 'data-baseurl="{{ site.baseurl }}/newsite"')
          page.content.sub!(/<button id="ma-unlock".*?<\/button>/, '<button id="ma-unlock" type="button" disabled>Report requests disabled in preview</button>')
          page.content.sub!('Name and email unlock your full report.', 'Report requests are disabled in this preview.')
        when '/maintenance-checklists/'
          page.content = page.content.split('<main id="main">').last.split('</main>').first
        when '/switching-from-spreadsheets-to-cmms/'
          page.content.sub!(%r{<style>.*?</style>}m, '')
          page.content.sub!(/\{% include case-study-promo.*?%\}/, '<a href="/case-studies/ames-goldsmith-uk/">Read the AMES case study →</a>')
        when '/cookie-policy/'
          page.content.sub!(%r{<button[^>]*data-cookie-action="settings".*?</button>}, '<a href="https://www.smartspanner.com/cookie-policy/" data-live>Change settings on the live site</a>')
        end
        if layout == 'newsite-campaign'
          page.content.gsub!(/<(input|textarea|select|button)\b/, '<\1 disabled')
        end
        site.pages << page
      end
    end
  end

  # Resolve internal navigation after Liquid has expanded shared includes.
  Jekyll::Hooks.register :site, :post_render do |site|
    next unless site.config['preview_navigation']
    base = site.config['baseurl'].to_s
    previews = site.pages.select { |p| p.url.start_with?('/newsite/') && p.url.end_with?('/') }
    routes = previews.map(&:url).to_set
    previews.each do |page|
      if page.data['layout'] == 'assessment'
        page.output.sub!(%r{<link rel="canonical" href="[^"]+">}, %(<link rel="canonical" href="#{page.data['canonical_url']}">))
      end
      page.output.gsub!(%r{(<a\b[^>]*?\bhref=")([^"]+)(".*?>)}i) do |tag|
        prefix, href, suffix = $1, $2, $3
        unless tag.include?('data-ss-form-type')
          prefix = prefix.sub('<a ', '<a data-ss-form-type="trial_signup" ') if href == site.config['signup_url']
          prefix = prefix.sub('<a ', '<a data-ss-form-type="demo_request" ') if href.end_with?('/book-a-demo', '/book-a-demo/')
          tag = prefix + href + suffix
        end
        next tag if suffix.include?('data-live')
        path, tail = href.split(/(?=[?#])/, 2)
        path = path.delete_prefix('https://www.smartspanner.com').delete_prefix(base)
        next tag unless path.start_with?('/')
        path += '/' unless path.end_with?('/')
        route = '/newsite' + MERGES.fetch(path, path)
        routes.include?(route) ? "#{prefix}#{base}#{route}#{tail}#{suffix}" : tag
      end
    end
  end
end
