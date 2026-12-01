import { readFile } from 'fs/promises'
import { isAxiosError } from 'axios'
import Handlebars from 'handlebars'
import { COLLECTION, WANTLIST, COLLECTIONVSWANTLIST } from 'data/constant.data'
import type { Request, Response } from 'express'
import type Body from 'interfaces/body.interface'
import type DiscogsService from 'services/discogs.service'

/**
 * DefaultController
 */
export default class DefaultController {
    private discogsService: DiscogsService

    /**
     * @param root Dependencies
     * @param root.discogsService DiscogsService
     */
    constructor({
        discogsService,
    }: {
        /** DiscogsService */
        discogsService: DiscogsService
    }) {
        this.discogsService = discogsService
    }

    /**
     * Home page
     * @param _req req
     * @param res res
     * @returns The page
     */
    public async getDefault(_req: Request, res: Response): Promise<Response> {
        return res.send(Handlebars.compile(await readFile('./src/templates/index.template.hbs', 'utf-8'))({}))
    }

    /**
     * Home page with data
     * @param req req
     * @param res res
     * @returns The page, with the comparison or the error
     */
    public async postDefault(req: Request<unknown, unknown, Body>, res: Response): Promise<Response> {
        const { userOne, userTwo, search, band } = req.body

        try {
            // Get user items from API
            const [userOneItems, userTwoItems] = await Promise.all([
                this.discogsService.fetchItems({
                    search: [COLLECTION, COLLECTIONVSWANTLIST].includes(search) ? COLLECTION : WANTLIST,
                    user: userOne,
                }),
                this.discogsService.fetchItems({
                    search: search === COLLECTION ? COLLECTION : WANTLIST,
                    user: userTwo,
                }),
            ])

            // Unique items of a user, of the band if filter set
            const uniqueItems = <T extends (typeof userTwoItems)[number]>(userItems: Array<T>): Array<T> =>
                userItems
                    // Remove duplicated items just in case
                    .filter((userItem, index, self) => self.findIndex(x => x.id === userItem.id) === index)
                    // Remove others bands if filter set
                    .filter(userItem => userItem.basic_information.artists.some(x => x.name.toLowerCase().includes(band.toLowerCase())))

            /** List of unique items to be displayed */
            const items = uniqueItems(
                // Add "isCommon" if item on both user
                userTwoItems.map(item => ({ ...item, isCommon: userOneItems.some(userOneItem => userOneItem.id === item.id) })),
            )

            /** Number of common items */
            const commonItemsTotal = items.filter(item => item.isCommon).length

            /** Count items total by user */
            const userOneUniqueItemsTotal = uniqueItems(userOneItems).length
            const userTwoUniqueItemsTotal = uniqueItems(userTwoItems).length

            return res.send(
                Handlebars.compile(await readFile('./src/templates/index.template.hbs', 'utf-8'))({
                    error: userTwoUniqueItemsTotal === 0 ? 'No releases were found for the second user' : null,
                    items,
                    total: {
                        userOne: userOneUniqueItemsTotal,
                        userTwo: userTwoUniqueItemsTotal,
                        percent: (commonItemsTotal / userTwoUniqueItemsTotal).toLocaleString(undefined, {
                            style: 'percent',
                            minimumFractionDigits: 2,
                        }),
                        common: commonItemsTotal,
                    },
                    value: {
                        userOne,
                        userTwo,
                        band,
                        isCollection: search === COLLECTION,
                        isWantlist: search === WANTLIST,
                        isCollectionVsWantlist: search === COLLECTIONVSWANTLIST,
                    },
                }),
            )
        } catch (error) {
            // eslint-disable-next-line no-console -- The container log is where a failed request is read
            console.error(error)

            /** Discogs explains a refused request in `message` */
            const data = isAxiosError<{
                /** Message */
                message?: string
            }>(error)
                ? error.response?.data
                : undefined

            return res.status(400).send(
                Handlebars.compile(await readFile('./src/templates/index.template.hbs', 'utf-8'))({
                    error: data?.message ?? data ?? (error instanceof Error ? error.message : 'Error'),
                    value: {
                        userOne,
                        userTwo,
                        band,
                        isCollection: search === COLLECTION,
                        isWantlist: search === WANTLIST,
                        isCollectionVsWantlist: search === COLLECTIONVSWANTLIST,
                    },
                }),
            )
        }
    }
}
