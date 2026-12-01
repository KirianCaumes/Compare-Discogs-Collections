import { create } from 'axios'
import { COLLECTION, WANTLIST } from 'data/constant.data'
import type { AxiosInstance } from 'axios'
import type ApiCollectionResult from 'interfaces/api-collection-result.interface'
import type ApiWantlistResult from 'interfaces/api-wantlist-result.interface'

/**
 * Discogs Service
 */
export default class DiscogsService {
    private parPage = 500 as const

    private url = {
        [COLLECTION]: 'users/{username}/collection/folders/0/releases',
        [WANTLIST]: '/users/{username}/wants',
    } as const

    private client: AxiosInstance

    constructor() {
        this.client = create({
            baseURL: 'https://api.discogs.com/',
            headers: {
                'User-Agent': 'discogs-compare-two-collections',
            },
            params: {
                token: process.env.DISCOGS_API_KEY,
            },
        })
    }

    /**
     * Get objects from discogs
     * @returns Items of the collection or of the wantlist
     */
    public async fetchItems({
        search,
        user,
    }: {
        /** Type of search */
        search: typeof COLLECTION | typeof WANTLIST
        /** Username to search */
        user: string
    }): Promise<Array<ApiCollectionResult['releases'][0] | ApiWantlistResult['wants'][0]>> {
        const url = this.url[search].replace('{username}', user)

        const pages = Math.ceil(
            (
                await this.client.request<ApiWantlistResult | ApiCollectionResult>({
                    url,
                    params: {
                        per_page: 1,
                        sort: 'year',
                        sort_order: 'asc',
                        page: 1,
                    },
                })
            ).data.pagination.items / this.parPage,
        )

        return (
            await Promise.all(
                Array.from({ length: pages }, (_, i) =>
                    this.client.request<ApiWantlistResult | ApiCollectionResult>({
                        url,
                        params: {
                            per_page: this.parPage,
                            sort: 'year',
                            sort_order: 'asc',
                            page: i + 1,
                        },
                    }),
                ),
            )
        ).flatMap<ApiCollectionResult['releases'][0] | ApiWantlistResult['wants'][0]>(x => {
            if ('wants' in x.data) {
                return x.data.wants
            }
            if ('releases' in x.data) {
                return x.data.releases
            }
            return []
        })
    }
}
